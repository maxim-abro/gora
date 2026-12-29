-- Root entries are franchises. Children are dated articles. Editors save a
-- working copy independently of the snapshot currently shown to readers.
CREATE TABLE franchise_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES franchise_entries ON DELETE CASCADE,
  revision integer NOT NULL DEFAULT 1,
  draft jsonb NOT NULL,
  published jsonb,
  visible boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (NOT visible OR published IS NOT NULL),
  CHECK (parent_id IS DISTINCT FROM id)
);
CREATE INDEX franchise_entries_parent ON franchise_entries(parent_id,created_at);
CREATE UNIQUE INDEX franchise_live_slug ON franchise_entries ((published->>'slug')) WHERE parent_id IS NULL;

CREATE TABLE franchise_uploads (
  owner_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  upload_id uuid NOT NULL, part integer NOT NULL, piece bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(owner_id, upload_id, part)
);
CREATE TABLE franchise_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE franchise_media (
  entry_id uuid NOT NULL REFERENCES franchise_entries ON DELETE CASCADE,
  image_id uuid NOT NULL REFERENCES franchise_images,
  live boolean NOT NULL,
  PRIMARY KEY(entry_id,image_id,live)
);
CREATE INDEX franchise_image_usage ON franchise_media(image_id);
-- Keep earned credit if an editor later removes the article.
CREATE TABLE franchise_reads (
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  article_id uuid NOT NULL, read_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id,article_id)
);
UPDATE site_controls SET flags=flags-'museum', revision=revision+1 WHERE flags ? 'museum';
