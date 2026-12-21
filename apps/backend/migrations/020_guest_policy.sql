-- Keep every earlier edition and receipt. Preserve custom text and pending drafts.
SELECT pg_advisory_xact_lock(hashtext('legal-versions'));
WITH revised AS (
  SELECT key, version, required, title, body,
    replace(replace(body,
      'У одного браузера могут быть разные пользователи. При добровольном переносе гостевого прогресса в аккаунт могут попасть их результаты. Не включай перенос на чужом устройстве.',
      'Гостевые результаты хранятся отдельно от аккаунта и не дают XP, гемов или достижений. Смотреть общие рейтинги можно без входа.'),
      'Согласие на перенос касается гостевого прогресса. ', '') AS updated
  FROM legal_current WHERE key='privacy'
)
INSERT INTO legal_versions(key,version,required,title,body,note)
SELECT key,version+1,required,title,updated,'Гостевые результаты хранятся отдельно от аккаунта.'
FROM revised WHERE body<>updated;
