CREATE TABLE ai_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_id uuid NOT NULL,
  kind text NOT NULL,
  schema_version smallint NOT NULL DEFAULT 1,
  label text NOT NULL,
  input jsonb NOT NULL,
  original_input jsonb NOT NULL,
  retry_of uuid REFERENCES ai_jobs(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','succeeded','failed','cancelled')),
  model text,
  result jsonb,
  error_code text,
  run_id uuid,
  lease_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  started_at timestamptz,
  finished_at timestamptz,
  entity_id text,
  applied_at timestamptz,
  UNIQUE(owner_id,request_id),
  CHECK ((status='succeeded') = (result IS NOT NULL)),
  CHECK ((status='running') = (lease_until IS NOT NULL)),
  CHECK (entity_id IS NULL OR status='succeeded')
);
CREATE INDEX ai_history ON ai_jobs(owner_id,created_at DESC,id);
CREATE INDEX ai_queue ON ai_jobs(created_at,id) WHERE status='queued';
CREATE UNIQUE INDEX ai_one_running ON ai_jobs((true)) WHERE status='running';

CREATE TABLE ai_job_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  job_id uuid NOT NULL REFERENCES ai_jobs(id) ON DELETE CASCADE,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  UNIQUE(job_id,state)
);
CREATE INDEX ai_unread ON ai_job_events(job_id) WHERE read_at IS NULL;

-- Only the newest state of each job needs attention. Persist it before waking clients.
CREATE FUNCTION ai_status_event() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE state_name text := CASE WHEN NEW.entity_id IS NOT NULL THEN 'applied' ELSE NEW.status END;
BEGIN
  UPDATE ai_job_events SET read_at=now() WHERE job_id=NEW.id AND read_at IS NULL;
  INSERT INTO ai_job_events(job_id,state,read_at) VALUES
    (NEW.id,state_name,CASE WHEN state_name IN ('applied','cancelled') THEN now() END);
  PERFORM pg_notify('gora_ai_changed',NEW.owner_id::text);
  RETURN NEW;
END $$;
CREATE TRIGGER ai_job_changed AFTER INSERT OR UPDATE OF status,entity_id ON ai_jobs
FOR EACH ROW EXECUTE FUNCTION ai_status_event();
