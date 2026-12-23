// Both achievements and standings use the same five consecutive finishes.
// Newest first matches the recent-results index and the personal stats query.
export const lastFiveStarts = `WINDOW last_five AS (
  PARTITION BY r.player_id ORDER BY r.recorded_at DESC, r.attempt_id DESC
  ROWS BETWEEN CURRENT ROW AND 4 FOLLOWING
)`;
export const fiveStartTotal = `CASE WHEN count(*) OVER last_five = 5 THEN sum(r.ms) OVER last_five END`;
