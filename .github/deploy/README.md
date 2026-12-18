# GORA Labs на Nuxt 4

Фронтенд рендерится на сервере. Nginx завершает TLS и проксирует запросы к Nitro на `127.0.0.1:3200`. Статические файлы `/_nuxt/` берутся из текущего и предыдущего релиза. Отдельная служба `pm2-gora-web` запускает PM2 и приложение `gora-web` после перезагрузки.

## Разработка

Используй Node.js 24. Установи зависимости через `npm ci`, затем запусти `npm run dev`. Укажи `NUXT_PUBLIC_API_ORIGIN` для локального API. По умолчанию используется https://api.gora.digital.

```bash
npm run typecheck
npm run build
HOST=127.0.0.1 PORT=3200 npm start
# В другом терминале
npm run check:ssr
```

Маршруты для карты сайта формируются в `shared/site.ts` из каталога и эпох музея. При добавлении игры заполни заголовок, описание и правила в `shared/seo.ts`. Скрипт проверки обходит sitemap, сверяет метаданные и ссылки в исходном HTML, проверяет ресурсы, редиректы, noindex и ответы 404.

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
