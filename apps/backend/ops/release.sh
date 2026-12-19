#!/usr/bin/env bash
# Installed outside the checkout. Run as gora-api, never as root.
set -euo pipefail
umask 027
[[ $(id -un) == gora-api ]]
export HOME=/srv/gora-api PM2_HOME=/srv/gora-api/.pm2 GIT_TERMINAL_PROMPT=0
export PATH=/opt/gora-node/bin:/srv/gora-api/runtime/node_modules/.bin:/usr/bin:/bin
cd "$HOME"
exec 8>.deploy.lock
flock -n 8 || exit 1
repo=https://github.com/maxim-abro/gora.git
sha=$(git ls-remote --exit-code --refs "$repo" refs/heads/api-build | cut -f1)
[[ $sha =~ ^[0-9a-f]{40}$ ]]
target="releases/$sha"
current=$(readlink current || true)
if [[ $current == "$target" && -s current/apps/backend/dist/main.js ]]; then exit 0; fi
if [[ -n $current ]]; then
  [[ $current =~ ^releases/[0-9a-f]{40}$ && -s current/apps/backend/dist/main.js ]]
else
  # First transition from the standalone repository. Keep it available for rollback.
  [[ ! -e current && -s app/ecosystem.config.js && -s app/dist/main.js ]]
fi
mkdir -p releases
stage=$(mktemp -d .incoming-XXXXXXXX)
trap 'find "$stage" -depth -delete' EXIT
if [[ ! -d $target ]]; then
  git clone -q --depth=1 --single-branch --no-tags -b api-build "$repo" "$stage/source"
  [[ $(git -C "$stage/source" rev-parse HEAD) == "$sha" ]]
  mkdir "$stage/site"
  git -C "$stage/source" archive HEAD package.json package-lock.json apps/backend \
    apps/frontend/package.json packages/shared | tar -x -C "$stage/site"
  (
    cd "$stage/site"
    npm ci -w apps/backend --include=dev --no-fund --no-audit --ignore-scripts
    npm run build:backend
    npm ci -w apps/backend --omit=dev --no-fund --no-audit --ignore-scripts
    node -e "require('./apps/backend/dist/app')"
  )
  mv -T "$stage/site" "$target"
fi
(
  cd "$target/apps/backend"
  node --env-file=/etc/gora-api/api.env dist/check-smtp.js
  node --env-file=/etc/gora-api/api.env dist/migrate.js
)

point() {
  ln -s "$1" "$stage/$2"
  mv -Tf "$stage/$2" "$2"
}
healthy() {
  local pid expected
  expected=$(realpath "$1")
  for attempt in {1..20}; do
    pid=$(pm2 pid gora-api)
    if [[ $pid =~ ^[1-9][0-9]*$ && $(readlink "/proc/$pid/cwd") == "$expected" ]] &&
        curl -fs --max-time 3 http://127.0.0.1:3100/health | grep -q '"status":"ok"'; then
      return 0
    fi
    sleep 1
  done
  return 1
}
activate() {
  if [[ -z $current ]]; then
    pm2 delete gora-api || return 1
    pm2 start current/apps/backend/ecosystem.config.js --only gora-api || return 1
  else
    pm2 restart gora-api || return 1
  fi
  healthy current/apps/backend && pm2 save
}
if [[ -n $current ]]; then point "$current" previous; fi
point "$target" current
if ! activate; then
  echo 'API startup failed, restoring previous code' >&2
  if [[ -n $current ]]; then
    point "$current" current
    pm2 restart gora-api
    healthy current/apps/backend
  else
    unlink current
    pm2 delete gora-api || true
    pm2 start app/ecosystem.config.js --only gora-api
    healthy app
  fi
  pm2 save
  exit 1
fi
echo "GORA API serving $sha"
for old in releases/*; do
  if [[ $old =~ ^releases/[0-9a-f]{40}$ && $old != "$target" && $old != "$current" ]]; then
    find "$old" -depth -delete
  fi
done
