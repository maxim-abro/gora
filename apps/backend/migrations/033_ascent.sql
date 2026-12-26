-- Additive only. Earlier clients and servers can continue to use activity_results.
CREATE TABLE ascent_summits (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  route_day integer NOT NULL,
  PRIMARY KEY (user_id, route_day)
);
