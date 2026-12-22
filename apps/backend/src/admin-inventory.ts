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
import { recordMilestones } from './notifications';
import { chances, inventoryHash, issueSerial, readItems, slots, themes } from './shop';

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
  return { items, revision: inventoryHash(items, user + (rows[0]?.version ?? '')) };
}

function description({ theme, slot, rarity, serial }: CosmeticItem) {
  return { theme, slot, rarity, serial };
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
    const result = await c.query('DELETE FROM cosmetic_items WHERE owner_id=$1 AND id=$2', [
      user,
      id,
    ]);
    if (result.rowCount !== 1) throw new ConflictException('INVENTORY_CHANGED');
    item = description(copy);
    removedForest = copy.theme === 'forest';
    after = count - 1;
  } else if (edit.action === 'clear') {
    if (!count) return before;
    const result = await c.query('DELETE FROM cosmetic_items WHERE owner_id=$1', [user]);
    if (result.rowCount !== count) throw new ConflictException('INVENTORY_CHANGED');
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
