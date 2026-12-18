#!/usr/bin/env bash
# GORA static frontend on Ubuntu 26.04. Run once from a root shell on the VPS.
set -euo pipefail
umask 022
export PATH=/usr/sbin:/usr/bin:/sbin:/bin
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

export DEBIAN_FRONTEND=noninteractive
apt-get -o Acquire::Retries=3 update
apt-get -o DPkg::Lock::Timeout=180 install -y --no-install-recommends \
  ca-certificates curl git nginx certbot python3 iproute2
if ! id -u gora-web >/dev/null 2>&1; then
  useradd --system --user-group --no-create-home --home-dir /var/lib/gora-web \
    --shell /usr/sbin/nologin gora-web
fi

install -d -m 0755 /usr/local/libexec "$webroot/.well-known/acme-challenge"
cat > /usr/local/libexec/gora-update <<'UPDATE'
#!/usr/bin/env bash
# Executed by systemd as gora-web. Do not build or run code from the branch.
set -euo pipefail
cd /var/lib/gora-web
repo=https://github.com/maxim-abro/gora.git
branch=gh-pages
head=$(git ls-remote --exit-code --refs "$repo" "refs/heads/$branch" | cut -f1)
[[ $head =~ ^[0-9a-f]{40}$ ]] || exit 1
current=$(readlink current || true)
target=releases/$head
if [[ $current == "$target" && -s current/index.html ]]; then
  exit 0
fi

mkdir -p releases
stage=$(mktemp -d .incoming-XXXXXXXX)
trap 'rm -rf -- "$stage"' EXIT
git clone --quiet --depth 1 --single-branch --no-tags --branch "$branch" "$repo" "$stage/site"
[[ $(git -C "$stage/site" rev-parse HEAD) == "$head" ]] || {
  echo 'The branch changed during download. Will retry on the next run.' >&2
  exit 1
}
rm -rf -- "$stage/site/.git"

# Reject incomplete builds and symlinks before making anything public.
python3 - "$stage/site" <<'CHECK'
from html.parser import HTMLParser
from pathlib import Path
import sys

root = Path(sys.argv[1])
if any(p.is_symlink() for p in root.rglob('*')):
    sys.exit('Symlink in release')
class Assets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.kinds = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'script' and attrs.get('src'):
            url = attrs['src']
        elif tag == 'link' and attrs.get('rel') == 'stylesheet':
            url = attrs.get('href', '')
        else:
            return
        path = (root / url.lstrip('/').split('?')[0]).resolve()
        if not path.is_relative_to(root.resolve()) or not path.is_file() or not path.stat().st_size:
            sys.exit(f'Missing or invalid asset: {url}')
        self.kinds.add(tag)

assets = Assets()
assets.feed((root / 'index.html').read_text(encoding='utf-8'))
if assets.kinds != {'script', 'link'}:
    sys.exit('No JS or CSS in index.html')
CHECK

if [[ ! -d $target ]]; then
  mv -T "$stage/site" "$target"
fi
if [[ $current =~ ^releases/[0-9a-f]{40}$ ]]; then
  ln -s "$current" "$stage/previous"
  mv -Tf "$stage/previous" previous
fi
ln -s "$target" "$stage/current"
mv -Tf "$stage/current" current
echo "GORA is serving $head"
for old in releases/*; do
  if [[ $old =~ ^releases/[0-9a-f]{40}$ && $old != "$target" && $old != "$current" ]]; then
    rm -rf -- "$old"
  fi
done
UPDATE
chmod 0755 /usr/local/libexec/gora-update

cat > /etc/systemd/system/gora-update.service <<'UNIT'
[Unit]
Description=Publish the latest GORA frontend
Wants=network-online.target
After=network-online.target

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
if ! systemctl start gora-update.service; then
  journalctl -u gora-update.service -n 18 --no-pager >&2
  die 'Не удалось получить сборку с GitHub.'
fi
systemctl enable --now gora-update.timer

work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT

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
    ssl_certificate /etc/letsencrypt/live/gora.digital/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/gora.digital/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
TLS
  fi
  cat <<'STATIC'
    root /var/lib/gora-web/current;
    index index.html;
    server_tokens off;
    gzip on;
    gzip_types text/css application/javascript image/svg+xml;
    add_header X-Content-Type-Options nosniff always;
    location ~ /\. { return 404; }
    location = /index.html {
        etag off;
        if_modified_since off;
        expires -1;
    }
    location /assets/ {
        expires 30d;
        try_files $uri @previous;
    }
    location @previous {
        root /var/lib/gora-web/previous;
        try_files $uri =404;
    }
    location / { try_files $uri $uri/ =404; }
}
STATIC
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
      "$scheme://$domain/" -o "$work/index.html" &&
      cmp -s "$work/index.html" /var/lib/gora-web/current/index.html; then
      return 0
    fi
    sleep 1
  done
  die "Nginx не вернул сборку по $scheme. Проверь nginx -T."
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
