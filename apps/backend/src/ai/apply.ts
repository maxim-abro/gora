import { ConflictException, NotFoundException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import type { GenerationKind } from '@gora/shared';

// Always lock the job before writing the entity. Rollback releases both changes together.
export async function lockGeneration(
  client: PoolClient,
  owner: string,
  id: string,
  kind: GenerationKind,
  target?: { gameId: number; roundId?: string },
) {
  const {
    rows: [job],
  } = await client.query(
    'SELECT kind,status,input,entity_id FROM ai_jobs WHERE owner_id=$1 AND id=$2 FOR UPDATE',
    [owner, id],
  );
  if (!job) throw new NotFoundException();
  if (job.entity_id) throw new ConflictException('AI_ALREADY_APPLIED');
  if (
    job.kind !== kind ||
    job.status !== 'succeeded' ||
    (target && (job.input.gameId !== target.gameId || job.input.roundId !== target.roundId))
  )
    throw new ConflictException('AI_WRONG_TARGET');
  return async (entityId: string) => {
    await client.query('UPDATE ai_jobs SET entity_id=$2,applied_at=now() WHERE id=$1', [
      id,
      entityId,
    ]);
  };
}
