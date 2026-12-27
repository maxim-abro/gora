#!/usr/bin/env bash
# Runs as gora-web. Only the prebuilt server and public assets enter a release.
set -euo pipefail
umask 022
export HOME=/var/lib/gora-web PM2_HOME=/var/lib/gora-web/.pm2
export PATH=/opt/gora-node/bin:/var/lib/gora-web/runtime/node_modules/.bin:/usr/bin:/bin
export GIT_TERMINAL_PROMPT=0
[[ $(id -un) == gora-web ]]
cd "$HOME/nuxt"
exec 8>.publish.lock
flock -n 8 || exit 1
repo=https://github.com/maxim-abro/gora.git
branch=nuxt-build
head=$(git ls-remote --exit-code --refs "$repo" "refs/heads/$branch" | cut -f1)
[[ $head =~ ^[0-9a-f]{40}$ ]]
target=releases/$head
current=$(readlink current || true)
if [[ $current == "$target" && -s current/server/index.mjs ]]; then exit 0; fi

mkdir -p releases
stage=$(mktemp -d .incoming-XXXXXXXX)
probe=
cleanup() {
  if [[ -n $probe ]]; then kill "$probe" 2>/dev/null || true; fi
  find "$stage" -depth -delete
}
trap cleanup EXIT
if [[ ! -d $target ]]; then
  git clone -q --depth 1 --single-branch --no-tags -b "$branch" "$repo" "$stage/repo"
  [[ $(git -C "$stage/repo" rev-parse HEAD) == "$head" ]]
  mkdir "$stage/site"
  git -C "$stage/repo" archive HEAD public server nitro.json SOURCE | tar -x -C "$stage/site"
  [[ -z $(find "$stage/site" -type l -print -quit) ]]
  mv -T "$stage/site" "$target"
fi
[[ -s $target/server/index.mjs && -d $target/public/_nuxt ]]
[[ $(cat "$target/SOURCE") =~ ^[0-9a-f]{40}$ ]]

# Check a real server-rendered page, then compare the live entry chunk after PM2 reload.
check() {
  local port=$1 expected=$2 status
  for attempt in {1..20}; do
    # Games can be hidden individually. During maintenance the home page is a real SSR 503.
    if status=$(curl -sS --max-time 4 -w '%{http_code}' "http://127.0.0.1:$port/" -o "$stage/page") &&
       { [[ $status == 200 ]] || { [[ $status == 503 ]] && grep -q 'Технические работы' "$stage/page"; }; } &&
       grep -q '<h1' "$stage/page" && grep -qF "$expected" "$stage/page" &&
       curl -fs --max-time 4 "http://127.0.0.1:$port/sitemap.xml" -o "$stage/map" &&
       grep -qF '<loc>https://gora.digital/</loc>' "$stage/map"; then return 0; fi
    sleep 0.4
  done
  return 1
}
NITRO_HOST=127.0.0.1 NITRO_PORT=13200 node "$target/server/index.mjs" &
probe=$!
check 13200 'application/ld+json'
entry=$(grep -oE '<script [^>]*src="/_nuxt/[^"]+\.js"' "$stage/page" | head -1)
[[ -n $entry ]]
kill "$probe"
wait "$probe" || true
probe=

point() {
  ln -s "$1" "$stage/$2"
  mv -Tf "$stage/$2" "$2"
}
if [[ $current =~ ^releases/[0-9a-f]{40}$ ]]; then point "$current" previous; fi
point "$target" current
if [[ ${1:-} == --prepare ]]; then exit 0; fi
if ! pm2 reload gora-web || ! check 3200 "$entry"; then
  echo 'Nuxt failed its live check. Restoring the previous build.' >&2
  if [[ $current =~ ^releases/[0-9a-f]{40}$ ]]; then
    point "$current" current
    pm2 reload gora-web
  fi
  exit 1
fi

echo "GORA serving $(cat current/SOURCE)"
for old in releases/*; do
  if [[ $old =~ ^releases/[0-9a-f]{40}$ && $old != "$target" && $old != "$current" ]]; then
    find "$old" -depth -delete
  fi
done
