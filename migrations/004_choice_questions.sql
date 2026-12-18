CREATE TABLE choice_questions (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  left_id text NOT NULL DEFAULT 'left',
  right_id text NOT NULL DEFAULT 'right',
  left_text text NOT NULL CHECK (char_length(btrim(left_text)) BETWEEN 1 AND 120),
  right_text text NOT NULL CHECK (char_length(btrim(right_text)) BETWEEN 1 AND 120),
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('published','pending','rejected','deleted')),
  version integer NOT NULL DEFAULT 1,
  author_id uuid REFERENCES users(id) ON DELETE SET NULL,
  reviewed_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  CHECK (left_id <> right_id AND left_text <> right_text)
);

-- Keep the original IDs so all votes and browser progress survive the switch to the catalog.
INSERT INTO choice_questions (id, left_id, left_text, right_id, right_text) VALUES
  ('limbs', 'arms', 'Остаться без рук', 'legs', 'Остаться без ног'),
  ('accidents', 'pee', 'Постоянно обоссываться', 'poop', 'Постоянно обсираться'),
  ('jackpot', 'now', '1 000 000 $ прямо сейчас', 'yearly', '50 000 $ каждый год до конца жизни'),
  ('ambush', 'goose', 'Каждое утро драться с гусём', 'kangaroo', 'Раз в год драться с кенгуру в случайный день'),
  ('lag', 'ping', 'Во всех играх пинг 300 мс', 'fps', 'Во всех играх максимум 15 FPS'),
  ('discomfort', 'socks', 'Всегда ходить в мокрых носках', 'crumbs', 'Всегда спать на простыне в крошках'),
  ('transport', 'teleport', 'Телепортироваться, но без одежды и вещей', 'flight', 'Летать, но со скоростью пешехода'),
  ('catchphrase', 'meow', 'Заканчивать каждую фразу словом «мяу»', 'greeting', 'Начинать любой разговор с «Ну чё, суки»'),
  ('price', 'finger', 'Отдать мизинец за 10 миллионов рублей', 'years', 'Отдать пять лет жизни за 100 миллионов рублей'),
  ('sound-effects', 'windows', 'Пердеть со звуком запуска Windows XP', 'alarm', 'Икать со звуком автосигнализации'),
  ('office', 'call', 'Назвать начальника «папочкой» на общем созвоне', 'mail', 'Месяц подписывать рабочие письма «Целую в попу»'),
  ('travel', 'flights', 'Бесплатно летать в любую точку мира', 'hotels', 'Бесплатно жить в любом отеле мира'),
  ('undo', 'seconds', 'Сколько угодно раз отматывать время на 10 секунд', 'save', 'Один раз загрузиться в любой день своей жизни'),
  ('confinement', 'solitary', 'Год в одиночной камере', 'reality', 'Десять лет на проекте «Дом-2»'),
  ('climax', 'ads', 'Смотреть минуту рекламы перед каждым оргазмом', 'horde', 'При каждом оргазме орать «За Орду!»'),
  ('wake-up', 'city', 'Каждое утро просыпаться где попало в своём городе', 'abroad', 'Раз в год просыпаться в чужой стране без документов'),
  ('disgust', 'drink', 'Выпить стакан воды из унитаза в поезде', 'eat', 'Съесть комок волос из слива в общаге'),
  ('honesty', 'truth', 'Всегда говорить только правду', 'trust', 'Верить всему, что тебе говорят'),
  ('pain', 'lego', 'Каждый день наступать босиком на LEGO', 'toe', 'Раз в неделю биться мизинцем о тумбочку'),
  ('perks', 'sleep', 'Высыпаться за два часа', 'food', 'Есть сколько угодно и не толстеть');

ALTER TABLE choice_votes ADD CONSTRAINT choice_question_fk
  FOREIGN KEY (question_id) REFERENCES choice_questions(id);
CREATE INDEX choice_questions_author ON choice_questions(author_id,created_at DESC);
CREATE UNIQUE INDEX choice_published_pair ON choice_questions
  (least(lower(left_text),lower(right_text)), greatest(lower(left_text),lower(right_text)))
  WHERE status='published';
CREATE UNIQUE INDEX choice_pending_pair ON choice_questions
  (author_id,least(lower(left_text),lower(right_text)), greatest(lower(left_text),lower(right_text)))
  WHERE status='pending';
