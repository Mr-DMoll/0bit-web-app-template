#!/usr/bin/env bash
# Deploys one Render service at the exact commit CI just checked, and waits
# until Render reports it live. Fails if the build or start fails.
#
# Usage: bash scripts/render-deploy.sh <service-id> <label>
# Needs:  RENDER_API_KEY (secret), GITHUB_SHA (set by GitHub Actions)
set -euo pipefail

SERVICE_ID="${1:?service id required}"
LABEL="${2:-service}"
: "${RENDER_API_KEY:?RENDER_API_KEY is not set}"
: "${GITHUB_SHA:?GITHUB_SHA is not set}"
API="https://api.render.com/v1"
AUTH=(-H "Authorization: Bearer ${RENDER_API_KEY}" -H "Accept: application/json")

echo "Deploying ${LABEL} at ${GITHUB_SHA:0:7}…"
response=$(curl -fsS -X POST "${API}/services/${SERVICE_ID}/deploys" "${AUTH[@]}" \
  -H "Content-Type: application/json" \
  -d "{\"commitId\":\"${GITHUB_SHA}\",\"clearCache\":\"do_not_clear\"}")
DEPLOY_ID=$(jq -r '.id // .deploy.id // empty' <<<"$response")
[ -n "$DEPLOY_ID" ] || { echo "Render did not return a deploy id: $response"; exit 1; }
echo "Render deploy ${DEPLOY_ID} started."

# Free instances build slowly; allow up to 25 minutes.
for _ in $(seq 1 100); do
  sleep 15
  status=$(curl -fsS "${API}/services/${SERVICE_ID}/deploys/${DEPLOY_ID}" "${AUTH[@]}" | jq -r '.status')
  case "$status" in
    live)
      echo "${LABEL} is live."; exit 0 ;;
    build_failed|update_failed|pre_deploy_failed|canceled|deactivated)
      echo "::error::${LABEL} deploy ${DEPLOY_ID} ended with status '${status}'. See the Render dashboard logs."; exit 1 ;;
    *)
      echo "  ${LABEL}: ${status}" ;;
  esac
done
echo "::error::Timed out waiting for ${LABEL} deploy ${DEPLOY_ID}."
exit 1
