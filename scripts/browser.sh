#!/usr/bin/env bash
set -euo pipefail
[[ "${TEST_PGDATABASE:-}" == *_test ]] || exit 1
export NUXT_PUBLIC_API_ORIGIN=http://127.0.0.1:3100
export VITE_API_ORIGIN=$NUXT_PUBLIC_API_ORIGIN
export VITE_SITE_ORIGIN=http://127.0.0.1:3200
export NUXT_PUBLIC_ADMIN_ORIGIN=http://127.0.0.1:3001
PORT=3200 HOST=127.0.0.1 node apps/frontend/.output/server/index.mjs &
web=$!
node node_modules/vite/bin/vite.js apps/admin --host 127.0.0.1 --port 3001 --strictPort &
admin=$!
trap 'kill "$web" "$admin" 2>/dev/null || true' EXIT
for port in 3001 3200; do
  curl -fsS --retry 8 --retry-connrefused --retry-delay 1 "http://127.0.0.1:$port/" -o /dev/null
done
kill -0 "$web" "$admin"
node --test scripts/browser.test.cjs
