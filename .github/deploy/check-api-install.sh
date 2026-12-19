#!/usr/bin/env bash
# Exercise the existing VPS layout with a local git remote and the CI PostgreSQL service.
set -euo pipefail
[[ $GITHUB_ACTIONS == true && $RUNNER_ENVIRONMENT == github-hosted ]]
trap 'sudo journalctl -u pm2-gora-api -u gora-api-update -n 40 --no-pager' ERR
home=/srv/gora-api
source_dir=/srv/test-api
sudo ln -s "$(dirname "$(dirname "$(realpath "$(command -v node)")")")" /opt/gora-node
sudo useradd --system --user-group --home-dir "$home" --shell /usr/sbin/nologin gora-api
sudo install -d -o gora-api -g gora-api "$home" "$home/runtime" "$home/app" "$home/app/dist" "$source_dir"
sudo install -d /etc/gora-api /usr/local/libexec
sudo install -m 0755 apps/backend/ops/release.sh /usr/local/libexec/gora-api-update
sudo install -m 0644 apps/backend/ops/{pm2-gora-api.service,gora-api-update.service,gora-api-update.timer} /etc/systemd/system/
sudo systemctl daemon-reload
as_api() {
  sudo -u gora-api -H env "PATH=/opt/gora-node/bin:$home/runtime/node_modules/.bin:/usr/bin:/bin" "$@"
}
git archive HEAD package.json package-lock.json apps/backend apps/frontend/package.json packages/shared |
  as_api tar -xf - -C "$source_dir"
sed -e 's/PGUSER=gora_dev/PGUSER=postgres/' -e 's/PGDATABASE=gora_dev/PGDATABASE=gora_test/' \
    -e 's/^PGPASSWORD=$/PGPASSWORD=postgres/' -e 's/^SMTP_HOST=$/SMTP_HOST=127.0.0.1/' \
    -e 's/^SMTP_USER=$/SMTP_USER=test@example.org/' -e 's/^SMTP_PASSWORD=$/SMTP_PASSWORD=unused/' \
    apps/backend/.env.example | sudo tee /etc/gora-api/api.env >/dev/null
sed "s|/srv/gora-api/current/apps/backend|/srv/gora-api/app|" apps/backend/ecosystem.config.js |
  as_api tee "$home/app/ecosystem.config.js" >/dev/null
echo 'setInterval(() => {}, 60000); process.send("ready")' | as_api tee "$home/app/dist/main.js" >/dev/null
cd "$home"
as_api npm install --prefix "$home/runtime" --ignore-scripts --no-fund --no-audit --save-exact pm2@7.1.4
as_api pm2 start app/ecosystem.config.js
as_api pm2 save
as_api pm2 kill
sudo systemctl start pm2-gora-api.service

cd "$source_dir"
as_api git init -q -b api-build
as_api git config --global "url.file://$source_dir.insteadOf" https://github.com/maxim-abro/gora.git
# The disposable mirror must never authenticate with a mail server.
echo 'export {}' | as_api tee apps/backend/src/check-smtp.ts >/dev/null
publish() {
  as_api git add .
  as_api git -c user.name=test -c user.email=test@example.org commit -qm test
  sudo systemctl start gora-api-update.service
  test "$(readlink "$home/current")" = "releases/$(as_api git rev-parse HEAD)"
  curl -fsS http://127.0.0.1:3100/health | grep -q '"status":"ok"'
}
publish
first=$(readlink "$home/current")
pid=$(as_api pm2 pid gora-api)
sudo systemctl start gora-api-update.service
test "$(as_api pm2 pid gora-api)" = "$pid"
echo 'second' | as_api tee apps/backend/revision >/dev/null
publish
test "$(readlink "$home/previous")" = "$first"
test "$(as_api cat "$home/current/apps/backend/revision")" = second
test "$(as_api pm2 pid gora-api)" != "$pid"
