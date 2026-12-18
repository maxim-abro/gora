-- Keep profile URLs independent of nicknames, login IDs and registration order.
ALTER TABLE users ADD COLUMN public_id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE;
