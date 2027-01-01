#!/usr/bin/env bash
# After a deploy: wait until the API runs this commit, then check it.
# Usage: scripts/smoke.sh API_URL COMMIT APP_ENV
set -euo pipefail
api=$1
commit=$2
env=$3

for try in $(seq 1 "${TRIES:-60}"); do
  live=$(curl -fsS "$api/api/ping" | jq -r .commit) || live=none
  if [ "$live" = "$commit" ]; then
    break
  fi
  echo "Try $try: live commit is $live, waiting for $commit"
  sleep "${WAIT:-10}"
done

if [ "$live" != "$commit" ]; then
  echo "The API never started running $commit"
  exit 1
fi

# the database answers, and it is the environment we meant
curl -fsS "$api/api/health" | jq -e --arg env "$env" '.env == $env'
# the preview has made-up people: one of them logs in
if [ "$env" = preview ]; then
  curl -fsS "$api/api/auth/login" -H 'Content-Type: application/json' \
    -d '{"email": "lecturer@example.com", "password": "logbook-demo-2026"}' \
    | jq -e '.user.role == "lecturer"'
fi
echo "Smoke test passed: $api runs $commit"
