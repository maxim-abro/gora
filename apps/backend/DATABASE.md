# Таблицы GORA

После миграции 043 в схеме приложения 65 таблиц в 15 группах. В [Управлении сайтом](https://admin.gora.digital/operations?tab=database) выбери «Таблицы БД». Поиск учитывает группу, имя и назначение. Размер включает данные, TOAST и индексы. Число строк берётся из статистики PostgreSQL и может отставать от фактического. Прочерк означает отсутствие оценки.

Каталог `gora_table_catalog` — обычное представление. Оно показывает только перечисленные в нём таблицы схемы приложения. Для SQL-клиентов группа и назначение записываются в комментарии к таблицам, если у них ещё нет комментария. Имена, схемы и `search_path` остались прежними, поэтому предыдущий выпуск API совместим с обновлением.

```sql
SELECT entity, table_name, purpose, pg_size_pretty(total_bytes) AS size, estimated_rows
FROM gora_table_catalog
ORDER BY entity, table_name;
```

| Группа | Количество | Таблицы |
| --- | ---: | --- |
| Аккаунты и доступ | 3 | `users`, `sessions`, `email_tokens` |
| Администрирование | 5 | `admin_tasks`, `role_changes`, `access_changes`, `inventory_changes`, `progress_changes` |
| Документы и приватность | 7 | `legal_operator`, `legal_versions`, `legal_reviews`, `legal_drafts`, `legal_receipts`, `legal_tickets`, `privacy_checks` |
| Прогресс и рейтинги | 5 | `activity_results`, `account_events`, `achievement_notifications`, `player_summary`, `leaderboard_build` |
| Магазин и инвентарь | 6 | `crystal_purchases`, `cosmetic_items`, `collected_designs`, `legendary_editions`, `legendary_returns`, `equipped_level_frames` |
| Сложные выборы | 6 | `choice_questions`, `choice_votes`, `choice_browsers`, `anonymous_choices`, `choice_credits`, `choice_key_check` |
| Старт Формулы-1 | 3 | `reaction_players`, `reaction_results`, `reaction_summary` |
| Пиксельная память | 2 | `memory_players`, `memory_results` |
| Восхождение | 3 | `ascent_camps`, `ascent_summits`, `ascent_trials` |
| Каталог игр | 2 | `game_catalog`, `game_terms` |
| Угадай игру | 4 | `interface_rounds`, `interface_uploads`, `interface_players`, `interface_answers` |
| Истории франшиз | 5 | `franchise_entries`, `franchise_images`, `franchise_media`, `franchise_uploads`, `franchise_reads` |
| ИИ-генерации | 2 | `ai_jobs`, `ai_job_events` |
| Аналитика и экономика | 6 | `site_visits`, `project_launches`, `retention_totals`, `earnings_checkpoints`, `gem_earnings`, `daily_drops` |
| Управление сайтом | 6 | `site_controls`, `control_history`, `deployed_versions`, `health_samples`, `fault_counts`, `schema_migrations` |

## Результаты аудита

Сравнение выполнено на изолированной PostgreSQL по миграциям до 041 и после 043. Использование сверено с исходниками API, представлениями, функциями, триггерами и внешними ключами. Размеры и частота обращений на VPS по тестовой базе не оцениваются.

| Объект | До | После |
| --- | ---: | ---: |
| Таблицы | 70 | 65 |
| Представления | 4 | 5 |
| Функции | 8 | 8 |
| Прикладные триггеры | 20 | 20 |
| Внешние ключи | 66 | 65 |
| Индексы | 138 | 133 |

Миграция 042 удаляет только следующие промежуточные снимки вместе с их собственными индексами и внешним ключом снимка прохождений.

- `legendary_editions_before_025`, `legendary_editions_before_030`, `legendary_editions_before_031`, `legendary_editions_before_032` содержали 9, 12, 15 и 21 старый счётчик. Для каждого проверяются наличие пары «коллекция и слот», прежний лимит и отсутствие уменьшения номера выдачи. Возвраты учитываются отдельно в `legendary_returns`.
- `ascent_trials_before_035` дублировала старые прохождения. Каждая запись должна присутствовать в `ascent_trials`. Новые прохождения допускаются.

Отсутствующие снимки пропускаются. Несовпадение данных, изменённый набор колонок или зависимое представление прерывают транзакцию. Для удаления используется `RESTRICT`. Откат приложения после фиксации миграции не восстановит старые снимки. Для восстановления их исторического состояния потребуется копия базы до 042.

### Что сохранили и почему

- `privacy_checks`, `ascent_summits` и `ascent_trials` участвуют в расчёте ранее заработанного прогресса. `choice_key_check` проверяется при запуске API.
- `interface_uploads` и `franchise_uploads` обслуживают загрузки по частям. Пустая таблица между загрузками ожидаема.
- `site_visits` хранит уникальные посещения по дню, браузеру и аккаунту, включая гостей. `gem_earnings` хранит отдельные события начисления. Отсутствие отдельного первичного ключа у этих таблиц само по себе не означает дублирование.
- В тестовой схеме все внешние ключи проверены, индексы действительны. При росте аналитики стоит измерить через `EXPLAIN` поиск по `user_id` в `site_visits`, `project_launches` и `gem_earnings` перед добавлением индексов.

### Изменение состава таблиц

В новой миграции обнови представление через `CREATE OR REPLACE VIEW`, комментарии и этот список. Тест в [database.cases.cjs](test/database.cases.cjs) сравнивает каталог с реальной тестовой схемой, проверяет права доступа и отдельно обновляет заполненные таблицы. Применённые миграции не редактируй.
