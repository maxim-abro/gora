-- Keep the existing IDs and first-attempt awards. Only the original built-in
-- diagrams are vectors. A replacement uploaded by an admin is already WebP.
ALTER TABLE interface_rounds ADD COLUMN credit jsonb;
UPDATE interface_rounds SET published=false, revision=revision+1
WHERE vector AND published;

ALTER TABLE interface_rounds ADD COLUMN hint text NOT NULL DEFAULT ''
  CHECK (length(hint) <= 220);

-- Preserve the original cards for the editor so publishing them only needs a screenshot.
UPDATE interface_rounds r SET hint=h.text
FROM game_catalog g JOIN (VALUES
  ('Q49740', 'Первую ночь часто приходится проводить в яме, наспех закрытой блоком земли.'),
  ('Q17452', 'Ограбления в Лос-Сантосе можно планировать от лица трёх разных героев.'),
  ('Q131007', 'Пока одни собирают рейд, другие прыгают по плитам у банка в Оргриммаре.'),
  ('Q771541', 'Пока твои союзники спорят, кто пойдёт на мид, курьер уже везёт кому-то сапог.'),
  ('Q4267401', 'Всюду ищешь Цири, но на партию в гвинт время найдётся всегда.'),
  ('Q12579896', 'Семью можно заселить в Уиллоу Крик, а потом потратить весь бюджет на кухню.'),
  ('Q2632206', 'Путь от Праги до Дрездена здесь лучше планировать с оглядкой на груз и время отдыха.'),
  ('Q23013817', 'Вместе с дедушкиной фермой тебе достались заросли сорняков и пятнадцать семян пастернака.'),
  ('Q111165107', 'В этой версии командного шутера пули и гранаты могут рассеять дым, а матч играют до 13 побед.'),
  ('Q24050047', 'Каждому району города нужен свой гекс. Иногда горы рядом с кампусом важнее плодородной земли.')
) AS h(qid,text) ON g.wikidata_id=h.qid
WHERE r.game_id=g.id AND r.vector;
