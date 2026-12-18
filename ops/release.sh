#!/bin/bash
# Run as the service account. The caller checks out a reviewed commit first.
set -euo pipefail
cd "$(dirname "$0")/.."
test "$(id -un)" = gora-api
export PATH="/opt/gora-node/bin:/srv/gora-api/runtime/node_modules/.bin:/usr/bin:/bin"
export PM2_HOME=/srv/gora-api/.pm2
npm ci --include=dev --no-fund --no-audit --ignore-scripts
npm run build
npm prune --omit=dev --no-fund --no-audit --ignore-scripts
node --env-file=/etc/gora-api/api.env dist/check-smtp.js
node --env-file=/etc/gora-api/api.env dist/migrate.js
pm2 startOrRestart ecosystem.config.js --update-env
for i in {1..20}; do
    if curl --fail --silent --max-time 3 http://127.0.0.1:3100/health | grep -q '"status":"ok"'; then
        pm2 save
        echo "GORA API ready at $(git rev-parse --short HEAD)"
        exit 0
    fi
    sleep 1
done
echo 'Local health check failed' >&2
exit 1
