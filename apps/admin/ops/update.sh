#!/usr/bin/env bash
# Install outside the repository. Never execute files from the build branch.
set -euo pipefail
[[ $(id -un) == gora-admin ]]
umask 022
export HOME=/var/lib/gora-admin GIT_TERMINAL_PROMPT=0
cd "$HOME"
exec 8>.deploy.lock
flock -n 8 || exit 0
repo=https://github.com/maxim-abro/gora.git
sha=$(git ls-remote --exit-code --refs "$repo" refs/heads/admin-build | cut -f1)
[[ $sha =~ ^[0-9a-f]{40}$ ]]
target=releases/$sha
current=$(readlink current || true)
if [[ $current == "$target" && -s current/index.html ]]; then exit 0; fi
mkdir -p releases
stage=$(mktemp -d .incoming-XXXXXXXX)
trap 'find "$stage" -depth -delete' EXIT
if [[ ! -d $target ]]; then
  git clone -q --depth=1 --single-branch --no-tags -b admin-build "$repo" "$stage/source"
  [[ $(git -C "$stage/source" rev-parse HEAD) == "$sha" ]]
  git -C "$stage/source" archive HEAD site | tar -xf - -C "$stage" --no-same-owner --no-same-permissions
  [[ -z $(find "$stage/site" -type l -print -quit) ]]
  mv -T "$stage/site" "$target"
fi
[[ -s $target/index.html && $(cat "$target/SOURCE") =~ ^[0-9a-f]{40}$ ]]
mapfile -t assets < <(grep -Eo '/assets/[A-Za-z0-9._-]+\.(js|css)' "$target/index.html")
(( ${#assets[@]} >= 2 ))
for asset in "${assets[@]}"; do test -s "$target$asset"; done
point() {
  ln -s "$1" "$stage/$2"
  mv -Tf "$stage/$2" "$2"
}
if [[ -n $current ]]; then
  [[ $current =~ ^releases/[0-9a-f]{40}$ && -s current/index.html ]]
  point "$current" previous
fi
point "$target" current
for old in releases/*; do
  [[ $old =~ ^releases/[0-9a-f]{40}$ && $old != "$target" && $old != "$current" ]] || continue
  find "$old" -depth -delete
done
echo "GORA Admin $(cat current/SOURCE)"
