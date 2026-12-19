#!/usr/bin/env bash
# GORA Nuxt frontend on Ubuntu 26.04. Run once from a root shell on the VPS.
set -euo pipefail
umask 022
export PATH=/opt/gora-node/bin:/usr/sbin:/usr/bin:/sbin:/bin
here=$(cd "$(dirname "$0")" && pwd)
die() { printf 'GORA: %s\n' "$*" >&2; exit 1; }

[[ $EUID == 0 ]] || die 'Запусти установщик от root.'
[[ $# == 0 || ( $# == 1 && $1 == --skip-issuance ) ]] || die 'Допустимый параметр — --skip-issuance.'
[[ -d /run/systemd/system ]] || die 'Для установки нужен systemd.'
exec 9>/run/lock/gora-install.lock
flock -n 9 || die 'Установка уже запущена.'

domain=gora.digital
site=/etc/nginx/conf.d/gora.digital.conf
webroot=/var/www/gora-acme
cert=/etc/letsencrypt/live/gora.digital
if [[ -e $site ]] && ! grep -qxF '# Managed by GORA' "$site"; then
  die "Файл $site уже существует. Проверь его перед установкой."
fi

[[ -x /opt/gora-node/bin/node && -x /opt/gora-node/bin/npm ]] || die 'Установи Node.js 24 в /opt/gora-node.'
if ! command -v nginx >/dev/null || ! command -v certbot >/dev/null; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get -o Acquire::Retries=3 update
  apt-get -o DPkg::Lock::Timeout=180 install -y --no-install-recommends \
    ca-certificates curl git nginx certbot python3 iproute2
fi
if ! id -u gora-web >/dev/null 2>&1; then
  useradd --system --user-group --no-create-home --home-dir /var/lib/gora-web \
    --shell /usr/sbin/nologin gora-web
fi

install -d -m 0755 /usr/local/libexec "$webroot/.well-known/acme-challenge"
home=/var/lib/gora-web
install -d -m 0755 -o gora-web -g gora-web "$home" "$home/runtime" "$home/nuxt"
install -d /etc/gora-web
backup=$(mktemp -d /root/gora-pre-nuxt-XXXXXXXX)
echo "Backup $backup"
for f in "$site" /usr/local/libexec/gora-update /etc/systemd/system/gora-update.{timer,service} \
    /etc/gora-web/ecosystem.config.js /etc/systemd/system/pm2-gora-web.service; do
  if [[ -f $f ]]; then cp -p "$f" "$backup/"; fi
done

# The user running Nuxt has its own PM2 daemon and no API environment.
(
  cd "$home"
  runuser -u gora-web -- env -i HOME="$home" PATH=/opt/gora-node/bin:/usr/bin:/bin \
    npm install --prefix "$home/runtime" --ignore-scripts --no-fund --no-audit --save-exact pm2@7.1.4
)
if systemctl is-active --quiet gora-update.timer; then systemctl stop gora-update.timer; fi
systemctl stop gora-update.service 2>/dev/null || true
install -m 0755 "$here/update.sh" /usr/local/libexec/gora-update
install -m 0644 "$here/ecosystem.config.js" /etc/gora-web/
install -m 0644 "$here/pm2-gora-web.service" /etc/systemd/system/

cat > /etc/systemd/system/gora-update.service <<'UNIT'
[Unit]
Description=Publish the latest GORA frontend
Wants=network-online.target
After=network-online.target pm2-gora-web.service
Requires=pm2-gora-web.service

[Service]
Type=oneshot
User=gora-web
Group=gora-web
StateDirectory=gora-web
StateDirectoryMode=0755
UMask=0022
Environment=GIT_TERMINAL_PROMPT=0
ExecStart=/usr/local/libexec/gora-update
TimeoutStartSec=150
NoNewPrivileges=yes
PrivateTmp=yes
ProtectHome=yes
ProtectSystem=strict
UNIT

cat > /etc/systemd/system/gora-update.timer <<'TIMER'
[Unit]
Description=Check the GORA frontend for new releases

[Timer]
OnBootSec=1min
OnUnitInactiveSec=2min
AccuracySec=10s

[Install]
WantedBy=timers.target
TIMER

systemctl daemon-reload
if [[ ! -s $home/nuxt/current/server/index.mjs ]]; then
  (cd "$home" && runuser -u gora-web -- env -i /usr/local/libexec/gora-update --prepare)
fi
systemctl enable --now pm2-gora-web.service
if ! systemctl start gora-update.service; then
  journalctl -u gora-update.service -n 18 --no-pager >&2
  die 'Не удалось получить сборку с GitHub.'
fi
work=$(mktemp -d)
trap 'find "$work" -depth -delete' EXIT
curl -fsS --retry 6 --retry-connrefused --retry-delay 1 --max-time 5 \
  http://127.0.0.1:3200/games/choices -o "$work/probe"
grep -q 'application/ld+json' "$work/probe" || die 'Nuxt не вернул HTML игры.'
systemctl enable --now gora-update.timer

listen_port() {
  printf '    listen %s;\n' "$1"
  if grep -q . /proc/net/if_inet6 2>/dev/null; then
    printf '    listen [::]:%s;\n' "$1"
  fi
}

render_site() {
  echo '# Managed by GORA'
  echo 'server {'
  listen_port 80
  cat <<'HTTP'
    server_name gora.digital;
    location ^~ /.well-known/acme-challenge/ {
        root /var/www/gora-acme;
        try_files $uri =404;
    }
HTTP
  if [[ $1 == https ]]; then
    echo '    location / { return 301 https://gora.digital$request_uri; }'
    echo '}'
    echo 'server {'
    listen_port '443 ssl'
    cat <<'TLS'
    server_name gora.digital;
    http2 on;
    ssl_certificate /etc/letsencrypt/live/gora.digital/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/gora.digital/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
TLS
  fi
  cat "$here/nuxt.conf"
}

activate_site() {
  render_site "$1" > "$work/new"
  if [[ -f $site ]]; then cp "$site" "$work/before"; else rm -f "$work/before"; fi
  install -m 0644 "$work/new" "$site"
  if ! nginx -t || ! systemctl enable --now nginx || ! systemctl reload nginx; then
    if [[ -f $work/before ]]; then
      install -m 0644 "$work/before" "$site"
    else
      rm -f "$site"
    fi
    die 'Не удалось включить конфигурацию Nginx. Предыдущий файл восстановлен.'
  fi
}

verify_site() {
  local scheme=$1 port=$2
  for attempt in {1..10}; do
    if curl -fsS --max-time 5 --noproxy '*' --resolve "$domain:$port:127.0.0.1" \
      "$scheme://$domain/games/choices" -o "$work/index.html" &&
      grep -q 'application/ld+json' "$work/index.html" &&
      grep -q '<h1' "$work/index.html"; then
      return 0
    fi
    sleep 1
  done
  if [[ -f $work/before ]]; then
    install -m 0644 "$work/before" "$site"
    nginx -t && systemctl reload nginx
  fi
  die "Nginx не вернул SSR по $scheme. Проверь nginx -T."
}

if [[ ! -s $cert/fullchain.pem || ! -s $cert/privkey.pem ]]; then
  activate_site http
  verify_site http 80
  echo "HTTP работает локально для $domain."
  if [[ $# == 1 ]]; then exit 0; fi

  # Do not request a certificate for stale A or AAAA records.
  python3 - "$domain" <<'DNS'
import ipaddress, json, socket, subprocess, sys
domain = sys.argv[1]
interfaces = json.loads(subprocess.check_output(['ip', '-j', 'addr', 'show']))
local = {ipaddress.ip_address(a['local']) for i in interfaces for a in i['addr_info']}
try:
    dns = {ipaddress.ip_address(r[4][0]) for r in socket.getaddrinfo(domain, 80, type=socket.SOCK_STREAM)}
except socket.gaierror:
    sys.exit('DNS пока не отвечает. Проверь A и AAAA, затем повтори установку.')
if not dns or dns - local:
    print('Адреса домена:', *dns)
    sys.exit('Проверь A и AAAA. Не все адреса домена принадлежат VPS. После обновления DNS повтори установку.')
DNS
  echo 'Certbot запросит данные для выпуска сертификата. Введи их на сервере.'
  certbot certonly --webroot -w "$webroot" --cert-name "$domain" -d "$domain" \
    --keep-until-expiring || die 'Проверь DNS и доступность TCP 80 извне, затем повтори установку.'
fi

install -d -m 0755 /etc/letsencrypt/renewal-hooks/deploy
cat > /etc/letsencrypt/renewal-hooks/deploy/gora-nginx <<'HOOK'
#!/bin/sh
set -e
/usr/sbin/nginx -t
/usr/bin/systemctl reload nginx
HOOK
chmod 0755 /etc/letsencrypt/renewal-hooks/deploy/gora-nginx
systemctl enable --now certbot.timer
activate_site https
verify_site https 443
# The old HTTP workers can still answer briefly after a graceful reload.
for attempt in {1..10}; do
  result=$(curl -sS --max-time 5 --noproxy '*' --resolve "$domain:80:127.0.0.1" \
    -o /dev/null -w '%{http_code} %{redirect_url}' "http://$domain/") || result=unavailable
  echo "HTTP check: $result"
  [[ $result == "301 https://$domain/" ]] && break
  sleep 1
done
[[ $result == "301 https://$domain/" ]] || die 'Проверь перенаправление HTTP на HTTPS в Nginx.'
echo 'Готово. https://gora.digital/ отвечает локально, автообновление включено.'
