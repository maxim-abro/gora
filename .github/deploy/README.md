# GORA Labs на Nuxt 4

Фронтенд рендерится на сервере. Nginx завершает TLS и проксирует запросы к Nitro на `127.0.0.1:3200`. Статические файлы `/_nuxt/` берутся из текущего и предыдущего релиза. Отдельная служба `pm2-gora-web` запускает PM2 и приложение `gora-web` после перезагрузки.

## Разработка

Выполняй команды из корня монорепозитория. Для [локальной разработки](../../README.md) используй `npm ci` и `npm run dev:frontend`. В режиме разработки Nuxt обращается к http://127.0.0.1:3100, в продакшене — к https://api.gora.digital. Для другого адреса задай `NUXT_PUBLIC_API_ORIGIN`.

```bash
npm run typecheck -w apps/frontend
npm run build:frontend
HOST=127.0.0.1 PORT=3200 npm start -w apps/frontend
# В другом терминале
npm run check:ssr
```

Маршруты для карты сайта формируются в `apps/frontend/shared/site.ts` из каталога и эпох музея. При добавлении игры заполни заголовок, описание и правила в `apps/frontend/shared/seo.ts`. Скрипт проверки обходит sitemap, сверяет метаданные и ссылки в исходном HTML, проверяет ресурсы, редиректы, noindex и ответы 404.

## Публикация

После пуша в `master` GitHub Actions собирает Nitro, тестирует SSR и установку на временной Ubuntu с тестовым сертификатом. Ветка `nuxt-build` содержит только проверенный результат сборки и файл `SOURCE` с коммитом исходников. Доступ на запись в эту ветку позволяет запускать код с правами пользователя сайта.

Установщик рассчитан на Ubuntu с systemd и Node.js 24 в `/opt/gora-node`. Для первого запуска проверь DNS и доступность портов 80 и 443, затем запусти `sudo bash .github/deploy/install.sh` из проверенного коммита. При наличии сертификата для gora.digital он используется повторно. Конфигурация VPS обновляется только при ручном запуске установщика. Копии прежних файлов находятся в `/root/gora-pre-nuxt-*`.

Таймер каждые две минуты проверяет сборку. Служба от пользователя `gora-web` запускает её на `127.0.0.1:13200`, проверяет HTML и sitemap, переключает ссылку `current` и вызывает PM2 reload. При ошибке проверки рабочей версии служба возвращает предыдущую сборку. Для отката исходников отмени нужный коммит через `git revert` и отправь изменения в `master`.

```bash
cat /var/lib/gora-web/nuxt/current/SOURCE
systemctl list-timers gora-update.timer certbot.timer
sudo systemctl status pm2-gora-web
sudo journalctl -u gora-update -n 30 --no-pager
sudo systemctl start gora-update.service
sudo nginx -t
npm run check:ssr -- https://gora.digital
```

## Постеры «Кинодуэли»

Nuxt отдаёт изображения по адресу `/posters/<id Кинопоиска>`. Список соответствий IMDb хранится в `apps/frontend/server/duel/catalog.ts`. При первом запросе сервер сохраняет изображение из [MetaHub](https://github.com/Stremio/addon-helloworld) в `.data/duel-posters/v1` относительно рабочего каталога процесса. В продакшене это `/var/lib/gora-web/.data/duel-posters/v1`. Файлы переживают смену релиза и не попадают в Git. Через 60 дней при следующем обращении сервер в фоне проверяет обновление. При сбое источника остаётся последняя рабочая копия.

После первой установки или добавления фильмов можно сразу загрузить всю подборку командой `node apps/frontend/scripts/warm-duel-posters.mjs https://gora.digital`. Повторный запуск проверяет доступность картинок и использует существующие копии.

Если с VPS нет связи с MetaHub, на машине с доступом запусти собранный Nuxt через `npm start -w apps/frontend` и выполни команду заполнения кэша с адресом локального сервера. Перенеси файлы из `apps/frontend/.data/duel-posters/v1` по SSH в тот же каталог на VPS с владельцем `gora-web`. Проверь контрольные суммы и повтори проверку через публичный адрес. Для уже загруженных постеров доступ к MetaHub не требуется.
