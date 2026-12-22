-- issued remains the highest serial ever allocated. Only explicit admin removals
-- can reopen a number. Historical gaps may represent permanently sold copies.
CREATE TABLE legendary_returns (
  theme text NOT NULL,
  slot text NOT NULL,
  serial integer NOT NULL CHECK (serial > 0),
  PRIMARY KEY (theme, slot, serial),
  FOREIGN KEY (theme, slot) REFERENCES legendary_editions(theme, slot)
);
