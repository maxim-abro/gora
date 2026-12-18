-- Keep existing accounts anonymous until their owner chooses a public name.
ALTER TABLE users ADD COLUMN nickname text
  CHECK (nickname COLLATE "C" ~ '^[A-Za-zА-Яа-яЁё0-9._-]{3,20}$'
    AND nickname COLLATE "C" ~ '[A-Za-zА-Яа-яЁё0-9]');

-- Consistent case folding for both Latin and Cyrillic, including on C-locale hosts.
CREATE UNIQUE INDEX users_nickname_unique ON users (lower(nickname COLLATE "pg_unicode_fast"));
