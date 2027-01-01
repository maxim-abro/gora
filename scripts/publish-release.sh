#!/usr/bin/env bash
set -euo pipefail

version=$(jq -er .version apps/frontend/package.json)
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
[[ "$(jq -er '.[0].version' apps/frontend/shared/releases.json)" == "$version" ]]
# Updating old notes must never publish a new release.
if [[ "$(git show HEAD^:apps/frontend/package.json | jq -er .version)" == "$version" ]]; then
  exit 0
fi
api=$(jq -er .version apps/backend/package.json)
admin=$(jq -er .version apps/admin/package.json)
tag="v$version"
[[ "$(git rev-parse HEAD)" == "$GITHUB_SHA" && "$GITHUB_REF" == refs/heads/master ]]
fetch_public_page() { curl -fsS --max-time 10 "$1"; }
release_is_live() {
  fetch_public_page https://gora.digital/release.json |
    jq -e --arg sha "$GITHUB_SHA" --arg v "$version" '.sha == $sha and (.version | split("+")[0]) == $v' >/dev/null &&
  fetch_public_page https://admin.gora.digital/release.json |
    jq -e --arg sha "$GITHUB_SHA" --arg v "$admin" '.sha == $sha and .version == $v' >/dev/null &&
  curl -fsS --max-time 10 -D "$RUNNER_TEMP/health.headers" https://api.gora.digital/health |
    jq -e '.status == "ok"' >/dev/null &&
  [[ "$(awk 'tolower($1)=="x-gora-version:" {print $2}' "$RUNNER_TEMP/health.headers" | tr -d '\r')" == "$api" ]] &&
  fetch_public_page https://gora.digital/versions > "$RUNNER_TEMP/versions.html" &&
  grep -F "id=\"$tag\"" "$RUNNER_TEMP/versions.html" >/dev/null
}

# The three publishers run independently, then the VPS polls for their builds.
for attempt in {1..60}; do
  if release_is_live; then break; fi
  if (( attempt == 60 )); then echo 'Production did not confirm the release' >&2; exit 1; fi
  sleep 15
done
fetch_public_page https://gora.digital/ > "$RUNNER_TEMP/home.html"
fetch_public_page https://gora.digital/sitemap.xml | grep -F '<loc>https://gora.digital/versions</loc>' >/dev/null
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import releases from './apps/frontend/shared/releases.json' with { type: 'json' }
const html = name => readFileSync(process.env.RUNNER_TEMP + '/' + name + '.html', 'utf8')
const ids = [...html('versions').matchAll(/<li\b[^>]* id="v([\d.]+)"/g)].map(match => match[1])
assert.deepEqual(ids, releases.map(release => release.version))
const footer = html('home').match(/<footer\b[^>]*>(.*?)<\/footer>/s)?.[1] ?? ''
assert.ok(footer.includes('href="/versions"') && footer.includes('v' + ids[0] + '+'))
JS
[[ "$(gh api "repos/$GITHUB_REPOSITORY/commits/master" --jq .sha)" == "$GITHUB_SHA" ]]
if ! gh release view "$tag" >/dev/null 2>&1; then
  existing=$(git ls-remote origin "refs/tags/$tag" | cut -f1)
  [[ -z "$existing" || "$existing" == "$GITHUB_SHA" ]]
  node apps/frontend/scripts/release-notes.mjs "$version" > "$RUNNER_TEMP/notes.md"
  gh release create "$tag" --target "$GITHUB_SHA" --title "GORA $tag" --notes-file "$RUNNER_TEMP/notes.md"
fi
[[ "$(gh api "repos/$GITHUB_REPOSITORY/commits/$tag" --jq .sha)" == "$GITHUB_SHA" ]]

# Only retire the exact release branch that was merged. Preserve any newer commits.
ref="refs/heads/release/$version"
if head=$(git rev-parse --verify -q HEAD^2); then
  if [[ "$(git ls-remote origin "$ref" | cut -f1)" == "$head" ]]; then
    git -c 'credential.helper=!gh auth git-credential' push --force-with-lease="$ref:$head" origin --delete "$ref"
  fi
fi
