#!/usr/bin/env bash
# Dashboard smoke test: every ops view must load from the running compose stack
# and render its view marker. Runs after tests/e2e/smoke.sh in CI and locally.
set -euo pipefail

BASE_URL=${BASE_URL:-http://127.0.0.1:3000}

# route -> data-view marker the page must render (dashboard v3.2 IA per spec §4.1)
declare -A VIEWS=(
  ["/"]="overview"
  ["/pipeline"]="pipeline"
  ["/agents"]="agents"
  ["/intent-signal"]="agent-revenue-intelligence"
  ["/icp-discovery"]="agent-icp"
  ["/lead"]="agent-lead"
  ["/outreach"]="agent-outreach"
  ["/ad"]="agent-ad"
  ["/conversion"]="agent-conversion"
  ["/settings/icp-config"]="settings-icp-config"
  ["/settings/integrations"]="settings-integrations"
  ["/settings/credits"]="settings-credits"
)

failed=0
for route in "/" "/pipeline" "/agents" "/intent-signal" "/icp-discovery" "/lead" "/outreach" "/ad" "/conversion" "/settings/icp-config" "/settings/integrations" "/settings/credits"; do
  view=${VIEWS[$route]}
  url="${BASE_URL}${route}"
  if html=$(curl -fsS --retry 10 --retry-delay 2 --retry-connrefused "$url"); then
    if [[ "${html}" == *"data-view=\"${view}\""* ]]; then
      echo "ok ${route} (${url}): view '${view}' rendered"
    else
      echo "FAIL ${route}: view marker '${view}' missing from response" >&2
      failed=1
    fi
  else
    echo "FAIL ${route}: no response from ${url}" >&2
    failed=1
  fi
done

if [[ "${failed}" -ne 0 ]]; then
  echo "dashboard smoke test FAILED" >&2
  exit 1
fi
echo "dashboard smoke test passed: all views render"
