# Таблицы GORA

Миграция 045 размещает 64 прикладные таблицы в 15 схемах PostgreSQL. В `public` остаются служебная таблица `schema_migrations` и представление `gora_table_catalog`. В SQL-клиенте обнови дерево схем и включи отображение нужных схем. Используй полные имена, например `accounts.users` и `inventory.cosmetic_items`.

| Схема | Содержимое | Таблиц | Таблицы |
| --- | --- | ---: | --- |
| `accounts` | Аккаунты и доступ | 3 | `users`, `sessions`, `email_tokens` |
| `admin` | Администрирование | 5 | `admin_tasks`, `role_changes`, `access_changes`, `inventory_changes`, `progress_changes` |
| `legal` | Документы и приватность | 7 | `legal_operator`, `legal_versions`, `legal_reviews`, `legal_drafts`, `legal_receipts`, `legal_tickets`, `privacy_checks` |
| `progress` | Прогресс и рейтинги | 5 | `activity_results`, `account_events`, `achievement_notifications`, `player_summary`, `leaderboard_build` |
| `inventory` | Магазин и инвентарь | 6 | `crystal_purchases`, `cosmetic_items`, `collected_designs`, `legendary_editions`, `legendary_returns`, `equipped_level_frames` |
| `choices` | Сложные выборы | 6 | `choice_questions`, `choice_votes`, `choice_browsers`, `anonymous_choices`, `choice_credits`, `choice_key_check` |
| `reaction` | Старт Формулы-1 | 3 | `reaction_players`, `reaction_results`, `reaction_summary` |
| `memory` | Пиксельная память | 2 | `memory_players`, `memory_results` |
| `ascent` | Восхождение | 3 | `ascent_camps`, `ascent_summits`, `ascent_trials` |
| `catalog` | Каталог игр | 2 | `game_catalog`, `game_terms` |
| `interface_quiz` | Угадай игру | 4 | `interface_rounds`, `interface_uploads`, `interface_players`, `interface_answers` |
| `franchises` | Истории франшиз | 5 | `franchise_entries`, `franchise_images`, `franchise_media`, `franchise_uploads`, `franchise_reads` |
| `ai` | ИИ-генерации | 2 | `ai_jobs`, `ai_job_events` |
| `analytics` | Аналитика и экономика | 6 | `site_visits`, `project_launches`, `retention_totals`, `earnings_checkpoints`, `gem_earnings`, `daily_drops` |
| `operations` | Управление сайтом | 5 | `site_controls`, `control_history`, `deployed_versions`, `health_samples`, `fault_counts` |
| `public` | Журнал миграций | 1 | `schema_migrations` |

```sql
SELECT schema_name, table_name, purpose, pg_size_pretty(total_bytes) AS size, estimated_rows
FROM public.gora_table_catalog
ORDER BY schema_name, table_name;
```

[Таблицы БД](https://admin.gora.digital/operations?tab=database) читают тот же каталог. Он привязан к объектам PostgreSQL через `regclass`. Размер включает данные, TOAST и индексы. Оценка числа строк обновляется при сборе статистики.

## Переход на схемы

1. Проверь полную резервную копию базы. После разделения дамп только схемы `public` не содержит данных приложения. Для проверки полного дампа используй [check-backup.sh](ops/check-backup.sh).
2. На работающем сервере сначала установи API 3.36.1 с миграцией 044. Роли приложения требуется право `CREATE` на базу. Имена новых схем должны быть свободны. Проверь заголовок `X-Gora-Version` у `GET /health`. Все процессы, включая старые подключения, должны поддерживать новые схемы. Сторонним обработчикам и ручным скриптам нужны полные имена либо соответствующий `search_path`.
3. Установи API 3.37.0. Миграция 045 выполняет `ALTER TABLE … SET SCHEMA` в транзакции. Вместе с таблицами переезжают индексы и принадлежащие им последовательности. Четыре прикладных представления и восемь функций также получают свои схемы. Функции используют собственный путь поиска, поэтому триггеры работают и при подключении из SQL-клиента. При конфликте имён или ожидании блокировки дольше двух секунд транзакция откатится.
4. После переноса код можно вернуть к 3.36.1. Версии 3.36.0 и старше не ищут таблицы в новых схемах. На пустой базе все миграции выполняются за один запуск.

API задаёт путь поиска только на собственных подключениях. Настройки ролей и базы остаются прежними. Тестовые установки используют изолированный префикс случайной схемы.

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

Создавай таблицы в нужной схеме явно. Для новой схемы сначала расширь путь поиска в [schemas.ts](src/database/schemas.ts). Обнови каталог в новой миграции, комментарии и этот список. Тест в [database.cases.cjs](test/database.cases.cjs) сравнивает каталог с реальной тестовой схемой, проверяет права доступа и отдельно обновляет заполненные таблицы. Применённые миграции не редактируй.
