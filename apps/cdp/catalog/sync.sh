#!/usr/bin/env bash
#
# Sync the data catalog + tracking plans from this folder to WHICHEVER workspace the
# RUDDERSTACK_ACCESS_TOKEN belongs to, then link each plan to its HTTP source (see
# the LINKS list below) with the violation settings in connection-config.json.
#
# The rudderlabs/rudderstack Terraform provider has NO tracking-plan/catalog
# resources, so the catalog is version-controlled here as rudder/v1 YAML
# (data-catalog/ + tracking-plans/) and pushed with rudder-cli (state lives in
# RudderStack itself — no local/S3 state). rudder-cli's own source resource can't
# manage HTTP sources, so the plan->source links are made through the Data Catalog
# API instead:
#   - link:   POST /v2/catalog/tracking-plans/{tpId}/sources/{srcId}  {config}
#   - update: PUT  same path (the POST returns 4xx once the link exists)
# Plans and sources are resolved BY NAME, so one script works against dev and
# prod, mirroring scripts/sync-transformations.sh.
#
# Violation settings start FLAG-ONLY (everything forwards, violations propagate);
# tighten by editing connection-config.json once the source's Events tab is clean.
#
# Usage:
#   export RUDDERSTACK_ACCESS_TOKEN=<token for the target workspace>
#   ./sync.sh              # validate + apply + link
#   ./sync.sh --dry-run    # validate + apply --dry-run + print the link call
set -euo pipefail
cd "$(dirname "$0")"

API="https://api.rudderstack.com"
: "${RUDDERSTACK_ACCESS_TOKEN:?Set RUDDERSTACK_ACCESS_TOKEN}"
DRY=false
[[ "${1:-}" == "--dry-run" ]] && DRY=true

CLI_VERSION="v0.17.0"   # pinned; bump deliberately (the CLI is pre-1.0)

# Plan -> source links, as "<plan display_name>|<source name>". Every pair uses
# the violation settings in connection-config.json.
LINKS=(
  "NRI Events|NRI Events App"
  "Sanity Content|Sanity Content"
  "NR Web|NR Web App"
)

# ---- rudder-cli (pinned, auto-installed into .bin/, gitignored) ----
CLI=".bin/rudder-cli"
cli_version() { "$CLI" --version 2>/dev/null | grep -o 'v\?[0-9][0-9.]*' | head -1 | sed 's/^v//'; }
if [[ ! -x "$CLI" || "$(cli_version)" != "${CLI_VERSION#v}" ]]; then
  os=$(uname -s)                                  # Darwin | Linux
  arch=$(uname -m); [[ "$arch" == "aarch64" ]] && arch="arm64"
  echo ">> installing rudder-cli ${CLI_VERSION} (${os}/${arch}) into .bin/"
  mkdir -p .bin
  curl -fsSL "https://github.com/rudderlabs/rudder-iac/releases/download/${CLI_VERSION}/rudder-cli_${os}_${arch}.tar.gz" \
    | tar -xz -C .bin rudder-cli
fi

# ---- validate + apply the YAML (events, properties, tracking plan) ----
echo ">> rudder-cli validate"
"$CLI" validate -l .

if $DRY; then
  echo ">> rudder-cli apply (dry-run)"
  "$CLI" apply -l . --dry-run
else
  echo ">> rudder-cli apply"
  "$CLI" apply -l . --confirm=false
fi

# ---- link each plan to its source (Data Catalog API; CLI can't manage HTTP sources) ----
auth=(-H "Authorization: Bearer ${RUDDERSTACK_ACCESS_TOKEN}" -H "Content-Type: application/json")

LINK_BODY=$(python3 -c "import json; print(json.dumps({'config': json.load(open('connection-config.json'))}))")

link_plan_to_source() {
  local plan_name="$1" source_name="$2" tp_id src_id http

  tp_id=$(curl -fsS "${auth[@]}" "$API/v2/catalog/tracking-plans" | python3 -c "
import json, sys
d = json.load(sys.stdin)
plans = d if isinstance(d, list) else next((v for v in d.values() if isinstance(v, list)), [])
print(next((p.get('id','') for p in plans if p.get('name') == '$plan_name' or p.get('display_name') == '$plan_name'), ''))
")
  [[ -n "$tp_id" ]] || { echo "ERROR: tracking plan named '$plan_name' not found in this workspace (did apply succeed?)" >&2; exit 1; }

  src_id=$(curl -fsS "${auth[@]}" "$API/v2/sources" | python3 -c "
import json, sys
d = json.load(sys.stdin)
srcs = d.get('sources', d) if isinstance(d, dict) else d
print(next((s.get('id','') for s in srcs if s.get('name') == '$source_name'), ''))
")
  [[ -n "$src_id" ]] || { echo "ERROR: source named '$source_name' not found in this workspace." >&2; exit 1; }

  if $DRY; then
    echo ">> [dry-run] POST $API/v2/catalog/tracking-plans/$tp_id/sources/$src_id"
    echo "   $LINK_BODY"
    return
  fi

  http=$(curl -s -o /tmp/catalog-link-resp.json -w "%{http_code}" "${auth[@]}" \
    -X POST "$API/v2/catalog/tracking-plans/$tp_id/sources/$src_id" -d "$LINK_BODY")
  if [[ "$http" == 2* ]]; then
    echo ">> linked plan '$plan_name' ($tp_id) -> source '$source_name' ($src_id) (created)"
  else
    # Already linked (or POST rejected) — update the existing connection's config.
    http=$(curl -s -o /tmp/catalog-link-resp.json -w "%{http_code}" "${auth[@]}" \
      -X PUT "$API/v2/catalog/tracking-plans/$tp_id/sources/$src_id" -d "$LINK_BODY")
    if [[ "$http" == 2* ]]; then
      echo ">> linked plan '$plan_name' ($tp_id) -> source '$source_name' ($src_id) (updated config)"
    else
      echo "ERROR: linking plan '$plan_name' to source '$source_name' failed (HTTP $http):" >&2
      cat /tmp/catalog-link-resp.json >&2; echo >&2
      exit 1
    fi
  fi
  rm -f /tmp/catalog-link-resp.json
}

for pair in "${LINKS[@]}"; do
  link_plan_to_source "${pair%%|*}" "${pair##*|}"
done

echo "Catalog sync complete."
