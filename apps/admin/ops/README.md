# Публикация админки

[GitHub Actions](../../../.github/workflows/admin.yml) проверяет приложение и публикует только содержимое `dist` и идентификатор исходного коммита `SOURCE` в папке `site` ветки `admin-build`. Сборка статическая, на VPS её отдаёт Nginx.

## Устройство VPS

- Отдельный системный пользователь `gora-admin` без входа владеет каталогом `/var/lib/gora-admin`. Nginx нужны права на чтение опубликованных файлов.
- `update.sh` установлен от root в `/usr/local/bin/gora-admin-update` с режимом 0755. Оба файла `gora-admin-update.*` установлены в `/etc/systemd/system/`. Таймер проверяет ветку каждые две минуты. Обновление выполняется от `gora-admin`. Установка переключает ссылку `current` и оставляет предыдущую версию в `previous` для открытых вкладок.
- `gora-admin.conf` установлен в `/etc/nginx/conf.d/`. Для TLS используется сертификат `admin.gora.digital` из Certbot, каталог проверки домена — `/var/www/gora-acme`. После правок проверь `nginx -t` перед перезагрузкой конфигурации.
- Включи `https://admin.gora.digital` в конце `WEB_ORIGINS` API и перезапусти API. Адрес сайта остаётся первым. Вход и выход общие с сайтом, cookie принадлежит API. Права проверяет NestJS.
- Файлы эксплуатации устанавливаются отдельно. Публикация интерфейса их не заменяет.

## Проверка и откат

Сверь `cat /var/lib/gora-admin/current/SOURCE` с SHA проверенного коммита. Проверь `systemctl status gora-admin-update.timer`, гостевой вход и обновление страницы на `/review`.

Для отката останови таймер и дождись завершения текущего обновления. Проверь наличие `previous/index.html`. От имени `gora-admin` в каталоге `/var/lib/gora-admin` выполни `ln -s "$(readlink previous)" rollback` и `mv -Tf rollback current`. После выпуска исправленной версии запусти службу обновления и верни таймер.
