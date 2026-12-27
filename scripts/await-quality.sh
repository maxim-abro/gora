#!/usr/bin/env bash
# The three publishers share a single browser suite. Only accept the same master SHA.
set -euo pipefail
for attempt in {1..70}; do
  status=$(gh api "repos/$GITHUB_REPOSITORY/actions/workflows/quality.yml/runs?branch=master&head_sha=$GITHUB_SHA" \
    --jq '[.workflow_runs[] | select(.event=="push" or .event=="workflow_dispatch")][0] | .conclusion // .status // "queued"')
  case "$status" in
    success) echo 'Browser and source checks passed'; exit 0 ;;
    queued|pending|waiting|in_progress|requested) sleep 10 ;;
    *) echo "Integration checks: $status"; exit 1 ;;
  esac
done
echo 'Timed out waiting for integration checks'
exit 1
