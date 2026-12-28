import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import type {
  CosmeticDesign,
  CosmeticItem,
  CosmeticSlot,
  CraftItems,
  Inventory,
  OpenPack,
  PackTheme,
  Rarity,
  SellDuplicates,
  SellStack,
  ShopCatalog,
} from '@gora/shared';
import { createHash, randomInt, randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import type { Session } from '../auth/auth.service';
import { lockProgress, recordMilestones } from '../progress/milestones';
import { playerStats } from '../progress/player-stats';
import { progress } from '../progress/progress';
import { accountWallet } from '../progress/wallet';

export const themes: PackTheme[] = [
  'frost',
  'neon',
  'sun',
  'forest',
  'racing',
  'newyear',
  'magic',
  'citadel',
  'ruins',
  'vhs',
];
export const slots: CosmeticSlot[] = ['frame', 'background', 'nickname'];
const price = 15;
export const chances = { common: 55, uncommon: 27, rare: 13, epic: 4, legendary: 1 };
export const craft: NonNullable<ShopCatalog['craft']> = {
  count: 10,
  upgrades: { common: 'uncommon', uncommon: 'rare', rare: 'epic' },
};

export async function catalog(db: Pool): Promise<ShopCatalog> {
  const { rows } = await db.query<ShopCatalog['editions'][number]>(
    `SELECT theme,slot,capacity,count(r.serial)::int AS returned,
       capacity-issued+count(r.serial)::int AS remaining
     FROM legendary_editions e LEFT JOIN legendary_returns r USING(theme,slot)
     GROUP BY e.theme,e.slot ORDER BY theme,slot`,
  );
  return { pack: 'mixed', bulkSize: 5, price, chances, craft, editions: rows };
}

export function rarityFor(roll: number): Rarity {
  for (const [name, percent] of Object.entries(chances)) {
    if (roll < percent) return name as Rarity;
    roll -= percent;
  }
  throw new RangeError('Invalid rarity roll');
}

export async function draw(client: PoolClient, theme: PackTheme, slot: CosmeticSlot, roll: number) {
  const rarity = rarityFor(roll);
  if (rarity !== 'legendary') return { rarity, serial: null };
  const serial = await issueSerial(client, theme, slot);
  return serial === null ? { rarity: 'epic', serial: null } : { rarity, serial };
}

export async function issueSerial(client: PoolClient, theme: PackTheme, slot: CosmeticSlot) {
  // Serialize grants and draws for this design before checking the free list.
  // A concurrent buyer must see the previous transaction's commit or rollback.
  await client.query(
    'SELECT 1 FROM legendary_editions WHERE theme=$1 AND slot=$2 FOR NO KEY UPDATE',
    [theme, slot],
  );
  const returned = await client.query<{ serial: number }>(
    `DELETE FROM legendary_returns WHERE theme=$1 AND slot=$2 AND serial=(
       SELECT min(serial) FROM legendary_returns WHERE theme=$1 AND slot=$2
     ) RETURNING serial`,
    [theme, slot],
  );
  if (returned.rows.length) return returned.rows[0].serial;
  const { rows } = await client.query<{ issued: number }>(
    `UPDATE legendary_editions SET issued=issued+1
     WHERE theme=$1 AND slot=$2 AND issued<capacity RETURNING issued`,
    [theme, slot],
  );
  return rows[0]?.issued ?? null;
}

// A retired theme can only identify a receipt for a retry.
export type PackRequest = OpenPack & { theme?: 'frost' | 'neon' | 'sun' | 'racing' };
type Action =
  | PackRequest
  | SellDuplicates
  | SellStack
  | CraftItems
  | { id: string; equipped: boolean }
  | { frameLevel: number; equipped: boolean };

async function craftItem(c: PoolClient, user: string, { ingredients, revision }: CraftItems) {
  const ids = ingredients.map((id) => id.toLowerCase()).sort();
  if (ids.length !== craft.count || new Set(ids).size !== craft.count)
    throw new ConflictException('INVALID_CRAFT');

  // The same ten copies identify a retry even if the request was reordered.
  // Once the result is gone, the spent IDs can only fail the ownership check.
  const order = createHash('sha256')
    .update(['craft', user, ...ids].join(':'))
    .digest('hex')
    .slice(0, 32);
  const previous = await c.query<{ id: string }>(
    'SELECT id FROM cosmetic_items WHERE owner_id=$1 AND buyer_id IS NULL AND order_id=$2',
    [user, order],
  );
  if (previous.rows.length) return { id: previous.rows[0].id, created: false };

  // Under the owner's progress lock, check even the copies we leave behind.
  // A concurrent sale must never turn a spare into the last copy without warning.
  const { items } = await readItems(c, user);
  if (inventoryHash(items) !== revision) throw new ConflictException('INVENTORY_CHANGED');
  const selected = items.filter((item) => !item.equipped && ids.includes(item.id));
  if (selected.length !== craft.count) throw new ConflictException('INVENTORY_CHANGED');
  const source = selected[0].rarity;
  const rarity = craft.upgrades[source];
  if (!rarity || selected.some((item) => item.rarity !== source))
    throw new ConflictException('INVALID_CRAFT');

  const removed = await c.query(
    'DELETE FROM cosmetic_items WHERE owner_id=$1 AND NOT equipped AND id=ANY($2::uuid[])',
    [user, ids],
  );
  if (removed.rowCount !== craft.count) throw new ConflictException('INVENTORY_CHANGED');
  const result = await c.query<{ id: string }>(
    `INSERT INTO cosmetic_items(owner_id,order_id,theme,slot,rarity)
     VALUES($1,$2,$3,$4,$5) RETURNING id`,
    [user, order, themes[randomInt(themes.length)], slots[randomInt(slots.length)], rarity],
  );
  await logDrops(c, 'craft', [rarity]);
  // Retain the first craft even if the player later consumes the result.
  await c.query(
    `INSERT INTO achievement_notifications(user_id,achievement_id) VALUES($1,'craft')
     ON CONFLICT (user_id,achievement_id) DO UPDATE SET manual=false
     WHERE achievement_notifications.manual`,
    [user],
  );
  return { id: result.rows[0].id, created: true };
}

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
      "SELECT 1 FROM crystal_purchases WHERE user_id=$1 AND NOT archived AND product='buyback' AND item=$2",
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

export async function readItems(c: PoolClient, user: string, orders?: string[]) {
  const { rows } = await c.query<CosmeticItem & { pack: number | null }>(
    `SELECT id,theme,slot,rarity,serial,equipped,received_at AS "receivedAt",
       CASE WHEN buyer_id=$1 THEN array_position($2::uuid[],order_id) END AS pack
     FROM cosmetic_items WHERE owner_id=$1 ORDER BY received_at DESC,slot,id`,
    [user, orders ?? null],
  );
  return {
    items: rows.map(({ pack: _, ...item }) => item),
    received: orders
      ? rows
          .filter((row) => row.pack !== null)
          .sort((a, b) => a.pack! - b.pack!)
          .map((row) => row.id)
      : undefined,
  };
}

// A batch keeps one receipt and order UUID per pack for the existing wallet,
// analytics and inventory constraints. The shared product ties them to one retry key.
async function logDrops(c: PoolClient, source: string, rarities: string[]) {
  await c.query(
    `INSERT INTO daily_drops(source,rarity,amount)
    SELECT $1,r,count(*) FROM unnest($2::text[]) r GROUP BY r ORDER BY r
    ON CONFLICT(day,source,rarity) DO UPDATE SET amount=daily_drops.amount+excluded.amount`,
    [source, rarities],
  );
}
async function openPacks(
  c: PoolClient,
  user: string,
  action: PackRequest,
  balance: number,
  opened: number,
  available: number,
) {
  const order = action.order.toLowerCase();
  const count = action.count ?? 1;
  const batch = count === 5;
  // Old clients submit a fully paid quote without a free count.
  const free = action.free ?? 0;
  const pack = action.theme ?? 'mixed';
  const product = 'pack:' + pack + (batch ? ':5:' + order : '');
  const {
    rows: [previous],
  } = await c.query<{ product: string; cost: number; archived: boolean }>(
    "SELECT product,cost,archived FROM crystal_purchases WHERE user_id=$1 AND item=$2 AND product LIKE 'pack:%'",
    [user, order],
  );
  if (previous) {
    if (previous.archived || previous.product !== product)
      throw new ConflictException('ORDER_CHANGED');
    const receipts = batch
      ? (
          await c.query<{ item: string; cost: number }>(
            'SELECT item,cost FROM crystal_purchases WHERE user_id=$1 AND product=$2 AND NOT archived ORDER BY item',
            [user, product],
          )
        ).rows
      : [{ item: order, cost: previous.cost }];
    if (
      receipts.length !== count ||
      receipts.reduce((sum, r) => sum + r.cost, 0) !== action.price ||
      receipts.filter((r) => r.cost === 0).length !== free
    )
      throw new ConflictException('ORDER_CHANGED');
    return { orders: receipts.map((r) => r.item), created: false };
  }
  if (action.free !== undefined && free !== Math.min(count, available))
    throw new ConflictException('ORDER_CHANGED');
  const total = price * (count - free);
  if (action.theme !== undefined || action.price !== total || action.opened !== opened)
    throw new ConflictException('ORDER_CHANGED');
  if (balance < total) throw new ConflictException('INSUFFICIENT_CRYSTALS');

  const orders = Array.from({ length: count }, (_, i) => (i ? randomUUID() : order)).sort();
  await c.query(
    `INSERT INTO crystal_purchases(user_id,product,item,cost)
     SELECT $1,$2,id,CASE WHEN n <= $5 THEN 0 ELSE $3::int END
     FROM unnest($4::text[]) WITH ORDINALITY AS packs(id,n)`,
    [user, product, price, orders, free],
  );
  // Lock limited editions in the same slot/theme order across all buyers.
  const rolls = orders.flatMap((id) =>
    slots.map((slot) => ({
      id,
      slot,
      theme: themes[randomInt(themes.length)],
      roll: randomInt(100),
    })),
  );
  rolls.sort(
    (a, b) => slots.indexOf(a.slot) - slots.indexOf(b.slot) || a.theme.localeCompare(b.theme),
  );
  const entries = [];
  for (const { id, slot, theme, roll } of rolls) {
    const { rarity, serial } = await draw(c, theme, slot, roll);
    entries.push({ id, theme, slot, rarity, serial });
  }
  await c.query(
    `INSERT INTO cosmetic_items(owner_id,buyer_id,order_id,theme,slot,rarity,serial)
     SELECT $1,$1,id,theme,slot,rarity,serial FROM jsonb_to_recordset($2::jsonb)
       AS items(id uuid,theme text,slot text,rarity text,serial int)`,
    [user, JSON.stringify(entries)],
  );
  await logDrops(
    c,
    'pack',
    entries.map((e) => e.rarity),
  );
  return { orders, created: true };
}

// Only compress for clients which explicitly opt in. Crafting needs every ID.
// Numbered copies, newly opened packs and equipped copies stay individually addressable.
export function stacked(snapshot: Inventory, view?: string): Inventory {
  if (view !== 'stacks') return snapshot;
  const stackSizes: Record<string, number> = {};
  const visible = new Set(snapshot.received);
  for (const item of snapshot.items) {
    const key = design(item);
    stackSizes[key] = (stackSizes[key] ?? 0) + 1;
    if (item.serial || item.equipped || stackSizes[key] === 1) visible.add(item.id);
  }
  return {
    ...snapshot,
    totalItems: snapshot.items.length,
    stackSizes,
    items: snapshot.items.filter((item) => visible.has(item.id)),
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
  let summary = progress(player);
  let wallet = await accountWallet(c, user, summary);
  let opened = player.packs;
  let orders: string[] | undefined;
  let crafted: string | undefined;
  let changed = false;
  if (action && 'ingredients' in action) {
    const result = await craftItem(c, user, action);
    crafted = result.id;
    changed = result.created;
  } else if (action && 'order' in action) {
    const result = await openPacks(c, user, action, wallet.balance, opened, wallet.freePacks ?? 0);
    orders = result.orders;
    if (result.created) {
      opened += orders.length;
      changed = true;
    }
  } else if (action && 'frameLevel' in action) {
    if (!summary.achievements.some((a) => a.frameLevel === action.frameLevel && a.unlocked))
      throw new ForbiddenException('FRAME_LOCKED');
    if (action.equipped) {
      await c.query(
        "UPDATE cosmetic_items SET equipped=false WHERE owner_id=$1 AND slot='frame' AND equipped",
        [user],
      );
      await c.query(
        'INSERT INTO equipped_level_frames(owner_id,level) VALUES($1,$2) ON CONFLICT(owner_id) DO UPDATE SET level=excluded.level',
        [user, action.frameLevel],
      );
    } else {
      await c.query('DELETE FROM equipped_level_frames WHERE owner_id=$1 AND level=$2', [
        user,
        action.frameLevel,
      ]);
    }
    changed = true;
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
        if (item.slot === 'frame')
          await c.query('DELETE FROM equipped_level_frames WHERE owner_id=$1', [user]);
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
      changed = true;
    }
  }
  const snapshot = await readItems(c, user, orders);
  let items = snapshot.items;
  let duplicateSale = quoteDuplicates(items);
  let sold: number | undefined;
  if (action && 'quote' in action) {
    items = await sellDuplicates(c, user, items, duplicateSale, action);
    sold = snapshot.items.length - items.length;
    if (sold) {
      duplicateSale = quoteDuplicates(items);
      changed = true;
    }
  }
  if (changed) {
    if (action && 'equipped' in action && action.equipped && !player.styled) {
      await c.query(
        `UPDATE users SET outfit_completed_at=now() WHERE id=$1 AND
        (SELECT count(*) FROM cosmetic_items WHERE owner_id=$1 AND equipped)
        + (SELECT count(*) FROM equipped_level_frames WHERE owner_id=$1)=3`,
        [user],
      );
    }
    const updated = await recordMilestones(c, user);
    if (!updated) throw new NotFoundException();
    // Opening a pack or equipping a frame can itself unlock a new level.
    summary = updated;
    wallet = await accountWallet(c, user, summary);
    await c.query("SELECT pg_notify('gora_inbox_changed',$1::text)", [user]);
  }
  const { rows: collected } = await c.query<CosmeticDesign>(
    'SELECT theme,slot,rarity FROM collected_designs WHERE user_id=$1 ORDER BY theme,slot,rarity',
    [user],
  );
  return {
    items,
    collected,
    balance: wallet.balance,
    freePacks: wallet.freePacks,
    levelFrames: summary.achievements.flatMap((a) =>
      a.unlocked && a.frameLevel ? [a.frameLevel] : [],
    ),
    equippedLevelFrame: wallet.outfit?.levelFrame,
    opened,
    duplicateSale,
    sold,
    crafted,
    craftRevision: duplicateSale?.quote ?? inventoryHash(items),
    received: snapshot.received,
  };
}
