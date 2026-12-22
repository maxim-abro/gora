import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import type {
  CosmeticItem,
  CosmeticSlot,
  Inventory,
  OpenPack,
  PackTheme,
  Rarity,
  SellDuplicates,
  SellStack,
  ShopCatalog,
} from '@gora/shared';
import { createHash, randomInt } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import type { Session } from './auth.service';
import { lockProgress, recordMilestones } from './notifications';
import { playerStats } from './player-stats';
import { progress } from './progress';
import { accountWallet } from './wallet';

export const themes: PackTheme[] = ['frost', 'neon', 'sun', 'forest'];
export const slots: CosmeticSlot[] = ['frame', 'background', 'nickname'];
const price = 15;
export const chances = { common: 55, uncommon: 27, rare: 13, epic: 4, legendary: 1 };

export async function catalog(db: Pool): Promise<ShopCatalog> {
  const { rows } = await db.query<ShopCatalog['editions'][number]>(
    'SELECT theme,slot,capacity,capacity-issued AS remaining FROM legendary_editions ORDER BY theme,slot',
  );
  return { pack: 'mixed', price, chances, editions: rows };
}

export function rarityFor(roll: number): Rarity {
  for (const [name, percent] of Object.entries(chances)) {
    if (roll < percent) return name as Rarity;
    roll -= percent;
  }
  throw new RangeError('Invalid rarity roll');
}

// The conditional UPDATE locks one edition, including its last serial number.
// All purchases visit slots in the same order to avoid deadlocks across buyers.
export async function draw(client: PoolClient, theme: PackTheme, slot: CosmeticSlot, roll: number) {
  const rarity = rarityFor(roll);
  if (rarity !== 'legendary') return { rarity, serial: null };
  const serial = await issueSerial(client, theme, slot);
  return serial === null ? { rarity: 'epic', serial: null } : { rarity, serial };
}

export async function issueSerial(client: PoolClient, theme: PackTheme, slot: CosmeticSlot) {
  const { rows } = await client.query<{ issued: number }>(
    `UPDATE legendary_editions SET issued=issued+1
     WHERE theme=$1 AND slot=$2 AND issued<capacity RETURNING issued`,
    [theme, slot],
  );
  return rows[0]?.issued ?? null;
}

type Action =
  | (OpenPack & { theme?: PackTheme })
  | SellDuplicates
  | SellStack
  | { id: string; equipped: boolean };

const design = (item: CosmeticItem) => `${item.theme}:${item.slot}:${item.rarity}`;

// Bind a sale to the exact copies and outfit the owner saw, including numbered items.
function quoteDuplicates(items: CosmeticItem[]) {
  const count = items.length - new Set(items.map(design)).size;
  if (!count) return;
  return { quote: inventoryHash(items), count };
}

export function inventoryHash(items: CosmeticItem[], context = '') {
  const hash = createHash('sha256').update(context);
  for (const item of items) hash.update(item.id + Number(item.equipped));
  return hash.digest('hex');
}

async function sellDuplicates(
  c: PoolClient,
  user: string,
  items: CosmeticItem[],
  sale: Inventory['duplicateSale'],
  action: SellDuplicates | SellStack,
) {
  const single = 'keepId' in action;
  const receipt = single ? action.quote + ':' + action.keepId : action.quote;
  if (!sale || sale.quote !== action.quote) {
    // Retrying a completed sale must never sell copies from a later pack.
    const previous = await c.query(
      "SELECT 1 FROM crystal_purchases WHERE user_id=$1 AND product='buyback' AND item=$2",
      [user, receipt],
    );
    if (previous.rowCount) return items;
    throw new ConflictException('INVENTORY_CHANGED');
  }
  // Derive the target group from the owner's copy; a missing ID must never fall back to a bulk sale.
  const target = single ? items.find((item) => item.id === action.keepId) : undefined;
  if (single && !target) throw new ConflictException('INVENTORY_CHANGED');
  const group = target ? items.filter((item) => design(item) === design(target)) : items;
  const keep = new Set(single ? [action.keepId] : action.keep);
  const survivors = group.filter((item) => keep.has(item.id));
  const count = single ? group.length - 1 : sale.count;
  if (
    count < 1 ||
    survivors.length !== keep.size ||
    survivors.length !== group.length - count ||
    new Set(survivors.map(design)).size !== survivors.length ||
    group.some((item) => item.equipped && !keep.has(item.id))
  )
    throw new ConflictException('INVENTORY_CHANGED');

  const discard = new Set(group.filter((item) => !keep.has(item.id)).map((item) => item.id));
  const removed = await c.query(
    'DELETE FROM cosmetic_items WHERE owner_id=$1 AND NOT equipped AND id=ANY($2::uuid[])',
    [user, [...discard]],
  );
  if (removed.rowCount !== count) throw new ConflictException('INVENTORY_CHANGED');
  // The shop is the buyer. Each removed copy pays exactly one crystal.
  await c.query(
    "INSERT INTO crystal_purchases(user_id,product,item,cost) VALUES($1,'buyback',$2,$3)",
    [user, receipt, removed.rowCount],
  );
  return items.filter((item) => !discard.has(item.id));
}

export async function readItems(c: PoolClient, user: string, order?: string) {
  const { rows } = await c.query<CosmeticItem & { received: boolean }>(
    `SELECT id,theme,slot,rarity,serial,equipped,received_at AS "receivedAt",
       (order_id=$2 AND buyer_id=$1) AS received
     FROM cosmetic_items WHERE owner_id=$1 ORDER BY received_at DESC,slot,id`,
    [user, order ?? null],
  );
  return {
    items: rows.map(({ received: _, ...item }) => item),
    received: order ? rows.filter((row) => row.received).map((row) => row.id) : undefined,
  };
}

export async function inventory(
  c: PoolClient,
  session: Session,
  action?: Action,
): Promise<Inventory> {
  const user = session.user.id;
  if (session.user.temporary_until) throw new ForbiddenException('PASSWORD_CHANGE_REQUIRED');
  await lockProgress(c, user);
  if (action) {
    const active = await c.query(
      `SELECT 1 FROM users u JOIN sessions s ON s.user_id=u.id
       WHERE u.id=$1 AND s.digest=$2 AND s.expires_at>now() AND u.temporary_until IS NULL
       AND u.blocked_at IS NULL AND u.verified_at IS NOT NULL FOR NO KEY UPDATE OF u`,
      [user, session.key],
    );
    if (!active.rowCount) throw new ForbiddenException();
  }
  const [player] = await playerStats(c, { userId: user });
  if (!player) throw new NotFoundException();
  let { balance } = await accountWallet(c, user, progress(player));
  let opened = player.packs;
  let order: string | undefined;
  let changed = false;
  if (action && 'order' in action) {
    order = action.order.toLowerCase();
    const product = 'pack:' + (action.theme ?? 'mixed');
    const {
      rows: [previous],
    } = await c.query<{ product: string }>(
      "SELECT product FROM crystal_purchases WHERE user_id=$1 AND item=$2 AND product LIKE 'pack:%'",
      [user, order],
    );
    if (previous) {
      if (previous.product !== product) throw new ConflictException('ORDER_CHANGED');
    } else {
      if (action.theme || action.price !== price || action.opened !== opened)
        throw new ConflictException('ORDER_CHANGED');
      if (balance < price) throw new ConflictException('INSUFFICIENT_CRYSTALS');
      await c.query(
        'INSERT INTO crystal_purchases(user_id,product,item,cost) VALUES($1,$2,$3,$4)',
        [user, product, order, price],
      );
      for (const slot of slots) {
        const theme = themes[randomInt(themes.length)];
        const { rarity, serial } = await draw(c, theme, slot, randomInt(100));
        await c.query(
          `INSERT INTO cosmetic_items(owner_id,buyer_id,order_id,theme,slot,rarity,serial)
           VALUES($1,$1,$2,$3,$4,$5,$6)`,
          [user, order, theme, slot, rarity, serial],
        );
      }
      opened++;
      balance -= price;
      changed = true;
    }
  } else if (action && 'id' in action) {
    const {
      rows: [item],
    } = await c.query<{ slot: CosmeticSlot; equipped: boolean }>(
      'SELECT slot,equipped FROM cosmetic_items WHERE owner_id=$1 AND id=$2 FOR UPDATE',
      [user, action.id],
    );
    if (!item) throw new NotFoundException();
    if (item.equipped !== action.equipped) {
      if (action.equipped) {
        await c.query(
          'UPDATE cosmetic_items SET equipped=false WHERE owner_id=$1 AND slot=$2 AND equipped',
          [user, item.slot],
        );
      }
      await c.query('UPDATE cosmetic_items SET equipped=$3 WHERE owner_id=$1 AND id=$2', [
        user,
        action.id,
        action.equipped,
      ]);
      if (action.equipped && !player.styled)
        await c.query(
          `UPDATE users SET outfit_completed_at=now() WHERE id=$1 AND
          (SELECT count(*) FROM cosmetic_items WHERE owner_id=$1 AND equipped)=3`,
          [user],
        );
      changed = true;
    }
  }
  const snapshot = await readItems(c, user, order);
  let items = snapshot.items;
  let duplicateSale = quoteDuplicates(items);
  let sold: number | undefined;
  if (action && 'quote' in action) {
    items = await sellDuplicates(c, user, items, duplicateSale, action);
    sold = snapshot.items.length - items.length;
    if (sold) {
      balance += sold;
      duplicateSale = quoteDuplicates(items);
      changed = true;
    }
  }
  if (changed) {
    await recordMilestones(c, user);
    await c.query("SELECT pg_notify('gora_inbox_changed',$1::text)", [user]);
  }
  return {
    items,
    balance,
    opened,
    duplicateSale,
    sold,
    received: snapshot.received,
  };
}
