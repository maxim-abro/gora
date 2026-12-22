-- A reset is an audited progress revision. Old receipts remain available for
-- site-wide analytics and rejected retries, independent of the current wallet.
ALTER TABLE progress_changes ADD COLUMN reset_data jsonb;
CREATE INDEX progress_reset_latest ON progress_changes(user_id,id DESC)
  WHERE reset_data IS NOT NULL;
ALTER TABLE crystal_purchases ADD COLUMN archived boolean NOT NULL DEFAULT false;
