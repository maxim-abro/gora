-- A hint belongs only to the current attempt, even if an old client advances the game.
ALTER TABLE interface_players ADD COLUMN hinted_attempt uuid;
-- Preserve the full reward for all answers recorded before this change.
ALTER TABLE interface_answers ADD COLUMN hint_used boolean NOT NULL DEFAULT false;
