import { ConflictException, NotFoundException } from '@nestjs/common';
import type {
  AdminInventory,
  AdminInventoryGrant,
  AdminInventoryRemove,
  CosmeticDesign,
  CosmeticItem,
  CosmeticSlot,
  InventoryRevision,
  PackTheme,
  Rarity,
} from '@gora/shared';
import { IsIn, IsUUID, Matches } from 'class-validator';
import type { PoolClient } from 'pg';
import { recordMilestones } from '../progress/milestones';
import { chances, inventoryHash, issueSerial, readItems, slots, themes } from '../shop/shop';

export class InventoryRevisionDto implements InventoryRevision {
  @Matches(/^[0-9a-f]{64}$/) revision!: string;
}
export class GrantItemDto extends InventoryRevisionDto implements AdminInventoryGrant {
  @IsIn(themes) theme!: PackTheme;
  @IsIn(slots) slot!: CosmeticSlot;
  @IsIn(Object.keys(chances)) rarity!: Rarity;
}
export class RemoveItemDto extends InventoryRevisionDto implements AdminInventoryRemove {
  @IsUUID('4') id!: string;
}

export type InventoryAction =
  | { action: 'grant'; data: AdminInventoryGrant }
  | { action: 'remove'; data: AdminInventoryRemove }
  | { action: 'clear'; data: InventoryRevision };

// The user lock is shared with purchases, sales, equip actions and progress edits.
// Include the last admin event so an old grant cannot be replayed after a clear.
async function snapshot(c: PoolClient, user: string): Promise<AdminInventory> {
  const { items } = await readItems(c, user);
  const { rows } = await c.query<{ version: string }>(
    `SELECT concat(
       (SELECT version FROM inventory_changes WHERE user_id=$1 ORDER BY id DESC LIMIT 1),
       (SELECT reset_data->>'version' FROM progress_changes WHERE user_id=$1 AND reset_data IS NOT NULL
        ORDER BY id DESC LIMIT 1)
     ) AS version`,
    [user],
  );
  return {
    items,
    legendaryReturns: items.filter((item) => item.serial !== null).length,
    revision: inventoryHash(items, user + (rows[0]?.version ?? '')),
  };
}

function description({ theme, slot, rarity, serial }: CosmeticItem) {
  return { theme, slot, rarity, serial };
}

// Only these explicit admin actions return numbers. Buyback and account deletion
// intentionally leave gaps. Never derive the serial to release from client input.
export async function removeAdminItems(
  c: PoolClient,
  owner: string,
  itemId: string | null,
  expected: number,
) {
  const { rows } = await c.query<{ removed: number }>(
    `WITH removed AS (
       DELETE FROM cosmetic_items WHERE owner_id=$1 AND ($2::uuid IS NULL OR id=$2)
       RETURNING theme,slot,serial
     ), released AS (
       INSERT INTO legendary_returns(theme,slot,serial)
       SELECT theme,slot,serial FROM removed JOIN legendary_editions USING(theme,slot)
       WHERE serial IS NOT NULL AND serial<=issued
     )
     SELECT count(*)::int AS removed FROM removed`,
    [owner, itemId],
  );
  if (rows[0].removed !== expected) throw new ConflictException('INVENTORY_CHANGED');
}

export async function adminInventory(
  c: PoolClient,
  actor: string,
  user: string,
  edit?: InventoryAction,
) {
  const before = await snapshot(c, user);
  if (!edit) return before;
  if (edit.data.revision !== before.revision) throw new ConflictException('INVENTORY_CHANGED');

  const count = before.items.length;
  let item: (CosmeticDesign & { serial: number | null }) | undefined;
  let after: number;
  let removedForest = false;
  if (edit.action === 'grant') {
    const { theme, slot, rarity } = edit.data;
    const serial = rarity === 'legendary' ? await issueSerial(c, theme, slot) : null;
    if (rarity === 'legendary' && serial === null) throw new ConflictException('EDITION_EMPTY');
    // No buyer and no purchase receipt. A grant never counts as a pack opening.
    await c.query(
      `INSERT INTO cosmetic_items(owner_id,order_id,theme,slot,rarity,serial)
       VALUES($1,gen_random_uuid(),$2,$3,$4,$5)`,
      [user, theme, slot, rarity, serial],
    );
    item = { theme, slot, rarity, serial };
    after = count + 1;
  } else if (edit.action === 'remove') {
    const id = edit.data.id.toLowerCase();
    const copy = before.items.find((i) => i.id === id);
    if (!copy) throw new NotFoundException();
    await removeAdminItems(c, user, id, 1);
    item = description(copy);
    removedForest = copy.theme === 'forest';
    after = count - 1;
  } else if (edit.action === 'clear') {
    if (!count) return before;
    await removeAdminItems(c, user, null, count);
    removedForest = before.items.some((i) => i.theme === 'forest');
    after = 0;
  } else {
    throw new NotFoundException();
  }
  await c.query(
    `INSERT INTO inventory_changes(actor_id,user_id,actor_nickname,user_nickname,action,
      before_count,after_count,item,removed_forest)
     SELECT a.id,u.id,coalesce(a.nickname,''),coalesce(u.nickname,''),$3,$4,$5,$6,$7
     FROM users a CROSS JOIN users u WHERE a.id=$1 AND u.id=$2`,
    [actor, user, edit.action, count, after, item ?? null, removedForest],
  );
  if (edit.action === 'grant') await recordMilestones(c, user);
  await c.query("SELECT pg_notify('gora_inbox_changed',$1::text)", [user]);
  return snapshot(c, user);
}
