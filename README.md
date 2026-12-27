# GORA

[Сайт](https://gora.digital), [админка](https://admin.gora.digital) и [API](https://api.gora.digital/health) разрабатываются в одной рабочей копии. Открой корень `gora` в редакторе или Codex, чтобы работать со всеми приложениями. Для агентов есть [AGENTS.md](AGENTS.md).

| Каталог | Назначение |
| --- | --- |
| [apps/frontend](apps/frontend) | Nuxt 4, SSR, игры, тесты, музей и личный кабинет |
| [apps/admin](apps/admin) | Панель управления на Vue 3, Vite и Element Plus с тёмной темой |
| [apps/backend](apps/backend) | NestJS, PostgreSQL, WebSocket и [описание API](apps/backend/README.md) |
| [packages/web](packages/web) | Клиент API, уведомления, аватарки и расчёт процентов для обоих интерфейсов |
| [packages/shared](packages/shared) | Общие типы запросов и ответов TypeScript |

## Первый запуск

Используй Node.js 24 LTS от 24.15, npm 11 и PostgreSQL 18. Выполняй команды из корня.

```sh
npm ci
cp -n apps/backend/.env.example apps/backend/.env
```

Создай локальную базу `gora_dev` и роль с правами на создание объектов. Укажи параметры подключения и тестового SMTP с TLS в `apps/backend/.env`. Данные для SMTP нужны при запуске, подключение проверяется отдельно командой `npm run smtp:check -w apps/backend` после сборки. Продакшен-конфигурация хранится на сервере.

```sh
npm run build:backend
npm run migrate
npm run dev
```

Открывай [фронтенд](http://127.0.0.1:3000), [админку](http://127.0.0.1:3001) и [проверку API](http://127.0.0.1:3100/health) через `127.0.0.1`. Укажи в существующем `apps/backend/.env` оба адреса в `WEB_ORIGINS=http://127.0.0.1:3000,http://127.0.0.1:3001`. По отдельности приложения запускаются через `npm run dev:frontend`, `npm run dev:admin` и `npm run dev:backend`.

Админка использует сеанс основного сайта. Войди с ролью `admin`. Адреса для Nuxt меняются через `NUXT_PUBLIC_API_ORIGIN` и `NUXT_PUBLIC_ADMIN_ORIGIN`, для Vite при сборке через `VITE_API_ORIGIN` и `VITE_SITE_ORIGIN`. Эти значения открыты всем посетителям. Указывай только адреса без путей и завершающего слеша.

## Проверки

Для API нужна отдельная база `gora_test`. Тесты создают временную схему и перехватывают почту.

Если в корне есть локальный файл `.env.gora-test`, используй отдельный тестовый кластер PostgreSQL через SSH. Для подключения нужен доступ к серверу. В первой вкладке запусти `ssh -NT -o ExitOnForwardFailure=yes -L 127.0.0.1:15433:127.0.0.1:5433 <пользователь>@<сервер>`. Во второй, из корня проекта, выполни `(set -a && . ./.env.gora-test && npm run test:backend)`. Для всех приложений замени команду npm на `npm test`. После проверки закрой свой туннель сочетанием Ctrl+C. Порт 5432 на сервере относится к рабочей БД.

Для локальной PostgreSQL задай `TEST_PGUSER`, `TEST_PGPASSWORD` и `TEST_PGPORT`, если они отличаются от тестовых значений.

```sh
npm run typecheck
TEST_PGDATABASE=gora_test npm test
npm run build
HOST=127.0.0.1 PORT=3200 npm start -w apps/frontend
# В другом терминале из корня
npm run check:ssr
```

Для одной части доступны `npm run test:frontend`, `npm run test:backend`, `npm run test:admin`, `npm run build:frontend`, `npm run build:admin` и `npm run build:backend`. Параметры тестовой БД нужны только API.

## Публикация

GitHub Actions проверяет изменения в pull request. В `master` отдельные процессы публикуют [Nuxt](.github/deploy/README.md) в `nuxt-build`, [админку](apps/admin/ops/README.md) в `admin-build` и [проверенную ревизию API](apps/backend/README.md#эксплуатация-на-vps) в `api-build`. Изменение одного приложения запускает его процесс. Изменение `packages/shared`, корневого манифеста, lock-файла или версии Node.js запускает все три. Изменения `packages/web` запускают сборки Nuxt и админки. Сервер получает релизы по HTTPS. Доступ на запись в эти ветки даёт возможность запускать код от имени соответствующего сервиса.

История обоих репозиториев сохранена. Для истории отдельного файла используй `git log --follow -- apps/backend/src/auth/security.ts` или аналогичный путь фронтенда.

### Границы модулей

В API файл `src/app.ts` собирает модули NestJS, общие настройки HTTP и проверки доступа. Подключение к PostgreSQL предоставляет `database`, сессиями управляет `auth`. Игровые сценарии находятся в `games`, расчёт опыта и выдача наград в `progress`, чтение публичных сводок в `leaderboard`. Технические метрики находятся в `monitoring`, продуктовая аналитика в `analytics`. Операции одного игрового события используют одно соединение и общую транзакцию.

В Nuxt маршруты остаются в `app/pages`. Логика инвентаря, открытия паков и дерева талантов находится в `app/modules`. Переноси туда связанную логику по разделам. Сетевые запросы проходят через существующий клиент сессии. Общие контракты профиля, прогресса, рейтинга и мониторинга находятся в `packages/shared`. Правила пересчёта рейтингов и проверки бэкапов описаны в [справочнике API](apps/backend/README.md).
