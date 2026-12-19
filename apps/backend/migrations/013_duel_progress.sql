ALTER TABLE activity_results
  DROP CONSTRAINT activity_results_activity_check,
  ADD CONSTRAINT activity_results_activity_check
    CHECK (activity IN ('cinema','raid','hero','color','duel'));

-- A draw belongs to a player once, even when the final is replayed another day.
CREATE UNIQUE INDEX activity_duel_draw ON activity_results (user_id, item)
  WHERE activity = 'duel';
