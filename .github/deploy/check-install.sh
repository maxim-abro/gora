#!/usr/bin/env bash
# Only runs on an ephemeral GitHub-hosted Ubuntu runner. No VPS credentials.
set -euo pipefail
[[ $GITHUB_ACTIONS == true && $RUNNER_ENVIRONMENT == github-hosted ]]
trap 'sudo journalctl -u pm2-gora-web -u gora-update -n 30 --no-pager' ERR
sudo ln -s "$(dirname "$(dirname "$(realpath "$(command -v node)")")")" /opt/gora-node
sudo useradd --system --user-group --home-dir /var/lib/gora-web --shell /usr/sbin/nologin gora-web
sudo install -d -m 0755 -o gora-web -g gora-web /var/lib/gora-web /srv/test-release
as_web() { sudo -u gora-web -H "$@"; }
as_web tar -xzf - -C /srv/test-release < "$RUNNER_TEMP/nuxt.tgz"
cd /srv/test-release
as_web git init -q -b nuxt-build
as_web git config --global url.file:///srv/test-release.insteadOf https://github.com/maxim-abro/gora.git
commit_build() {
  as_web git add -f -- public server nitro.json SOURCE
  as_web git -c user.name=test -c user.email=test@example.org commit -qm test
}
commit_build
cd "$GITHUB_WORKSPACE"
live=/etc/letsencrypt/live/gora.digital
sudo mkdir -p "$live"
sudo openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=gora.digital' \
  -addext 'subjectAltName=DNS:gora.digital' -keyout "$live/privkey.pem" -out "$live/fullchain.pem" 2>/dev/null
sudo cp "$live/fullchain.pem" /usr/local/share/ca-certificates/gora-test.crt
sudo update-ca-certificates
sudo bash .github/deploy/install.sh --skip-issuance
sudo nginx -t
sudo systemctl is-active nginx pm2-gora-web gora-update.timer certbot.timer
echo ok | sudo tee /var/www/gora-acme/.well-known/acme-challenge/check
http=(curl -fsS --noproxy '*' --resolve gora.digital:80:127.0.0.1)
https=(curl -fsS --noproxy '*' --resolve gora.digital:443:127.0.0.1)
test "$("${http[@]}" http://gora.digital/.well-known/acme-challenge/check)" = ok
test "$("${http[@]}" -o /dev/null -w '%{redirect_url}' http://gora.digital/)" = 'https://gora.digital/'
test "$("${https[@]}" --http2 -o /dev/null -w '%{http_version}' https://gora.digital/)" = 2
test "$("${https[@]}" --http1.1 -o /dev/null -w '%{http_version}' https://gora.digital/)" = 1.1
"${https[@]}" https://gora.digital/sitemap.xml | grep 'games/choices'
"${https[@]}" https://gora.digital/release.json | cmp - apps/frontend/public/release.json
file=$(find apps/frontend/.output/public/_nuxt -name '*.js' -print -quit)
"${https[@]}" "https://gora.digital/${file#apps/frontend/.output/public/}" | cmp - "$file"

# Simulate a second release and ensure the running process follows the new link.
cd /srv/test-release
as_web mv server/index.mjs server/original.mjs
echo 'process.env.NUXT_PUBLIC_BUILD_NUMBER="reloadtest"; await import("./original.mjs");' | as_web tee server/index.mjs >/dev/null
commit_build
sudo systemctl start gora-update.service
test "$(readlink /var/lib/gora-web/nuxt/current)" = "releases/$(as_web git rev-parse HEAD)"
"${https[@]}" https://gora.digital/ -o "$RUNNER_TEMP/live.html"
grep -q 'reloadtest' "$RUNNER_TEMP/live.html"
