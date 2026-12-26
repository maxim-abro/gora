-- Keep classic climbs independent, including for previously opened tabs.
CREATE TABLE ascent_trials (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mode text NOT NULL CHECK (mode IN ('lava','hook')),
  route_day integer NOT NULL,
  PRIMARY KEY (user_id, mode, route_day)
);
