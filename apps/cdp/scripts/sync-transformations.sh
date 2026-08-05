#!/usr/bin/env bash
#
# Sync RudderStack transformations from this package to the control plane of WHICHEVER
# workspace the RUDDERSTACK_ACCESS_TOKEN belongs to. Safe to run against multiple
# workspaces (dev/prod) with the same manifest.
#
# The rudderlabs/rudderstack Terraform provider has NO transformation resource, so
# transformations are version-controlled here as TypeScript (src/*.ts), bundled to
# dist/*.js with `pnpm build`, and pushed via the RudderStack Transformations API.
#
# Resolution is BY NAME, not by a stored id: transformation ids differ per workspace, so
# each run looks the transformation up by name in the target workspace and either updates
# it (if it exists) or creates it (if not).
#
# Create vs update (learned the hard way):
#   - CREATE: POST /transformations?publish=true  (publish is a QUERY PARAM, not a body
#     field) with body {name, description, code, language, destinationIds:[...]}.
#     destinationIds attach only when publish=true. Description must be plain text
#     (special chars like {}[]();:' are rejected by the create validator).
#   - UPDATE: POST /transformations/{id}?publish=true (publish is a QUERY PARAM here too —
#     a body `publish` field is silently ignored, creating an unpublished draft) with body
#     {name, description, code, language}. Publishes a new live version.
#
# Attachments (which destinations a transformation runs on) are resolved by NAME from the
# manifest's attachedDestinationNames against the live destinations, and ensured via the
# internal endpoint POST /workspaces/{wid}/transformations/{id}/connectToDestination
# (idempotent add; it does not prune).
#
# Usage:
#   export RUDDERSTACK_ACCESS_TOKEN=<token for the target workspace>
#   pnpm build && ./scripts/sync-transformations.sh   # build TS -> JS, then push + attach
#   ./scripts/sync-transformations.sh --dry-run       # print what would be sent, change nothing
set -euo pipefail
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

API="https://api.rudderstack.com"
: "${RUDDERSTACK_ACCESS_TOKEN:?Set RUDDERSTACK_ACCESS_TOKEN}"
DRY=false
[[ "${1:-}" == "--dry-run" ]] && DRY=true

count=$(python3 -c 'import json;print(len(json.load(open("transformations.json"))["transformations"]))')

# The manifest references bundled output in dist/ — fail early if a build is missing.
for f in $(python3 -c 'import json;print("\n".join(t["file"] for t in json.load(open("transformations.json"))["transformations"]))'); do
  [[ -f "$f" ]] || { echo "ERROR: $f not found — run 'pnpm build' first." >&2; exit 1; }
done

# Workspace id is needed for the internal connectToDestination endpoint.
WORKSPACE_ID=$(curl -s -H "Authorization: Bearer ${RUDDERSTACK_ACCESS_TOKEN}" \
  "$API/v2/workspace" | python3 -c 'import json,sys;print(json.load(sys.stdin)["workspace"]["id"])')

# Live destinations (resolve attachment by NAME -> current id) and live transformations
# (resolve the transformation by NAME -> current id in THIS workspace).
DESTS_JSON=$(curl -s -H "Authorization: Bearer ${RUDDERSTACK_ACCESS_TOKEN}" "$API/v2/destinations")
ALL_TX=$(curl -s -H "Authorization: Bearer ${RUDDERSTACK_ACCESS_TOKEN}" "$API/transformations")

for i in $(seq 0 $((count-1))); do
  name=$(python3 -c "import json;print(json.load(open('transformations.json'))['transformations'][$i]['name'])")

  # Resolve this transformation's id BY NAME in the target workspace (empty if absent).
  id=$(ALL_TX="$ALL_TX" python3 -c "
import json, os
d = json.loads(os.environ['ALL_TX'])
ts = d['transformations'] if isinstance(d, dict) and 'transformations' in d else d
nm = json.load(open('transformations.json'))['transformations'][$i]['name']
print(next((t['id'] for t in ts if t.get('name') == nm), ''))
")
  echo ">> ${name} (${id:-NEW})"

  # Destinations to attach, resolved by name -> current ids (space-separated + JSON array).
  dest_ids=$(DESTS_JSON="$DESTS_JSON" python3 -c "
import json, os, sys
t = json.load(open('transformations.json'))['transformations'][$i]
by_name = {d['name']: d['id'] for d in json.loads(os.environ['DESTS_JSON'])['destinations']}
out = []
for n in t.get('attachedDestinationNames', []):
    if n in by_name: out.append(by_name[n])
    else: print(f'   WARN: destination named {n!r} not found (skipping attach)', file=sys.stderr)
print(' '.join(out))
")
  dest_ids_json=$(python3 -c "import json,sys;print(json.dumps(sys.argv[1].split()))" "$dest_ids")

  if [[ -z "$id" ]]; then
    # CREATE + publish + attach in one call (publish is a query param).
    if $DRY; then
      echo "   [dry-run] POST $API/transformations?publish=true  destinationIds=$dest_ids_json"
      continue
    fi
    create_body=$(DEST_IDS="$dest_ids_json" python3 -c "
import json, os
t=json.load(open('transformations.json'))['transformations'][$i]
print(json.dumps({
  'name': t['name'],
  'description': t.get('description',''),
  'code': open(t['file']).read(),
  'language': t['language'],
  'destinationIds': json.loads(os.environ['DEST_IDS']),
}))")
    cresp=$(curl -s -w "\n%{http_code}" \
      -H "Authorization: Bearer ${RUDDERSTACK_ACCESS_TOKEN}" \
      -H "Content-Type: application/json" \
      -X POST "$API/transformations?publish=true" -d "$create_body")
    chttp=$(printf '%s' "$cresp" | tail -1); cpayload=$(printf '%s' "$cresp" | sed '$d')
    if [[ "$chttp" != 2* ]]; then echo "   ERROR creating (HTTP $chttp): $cpayload" >&2; exit 1; fi
    newid=$(printf '%s' "$cpayload" | python3 -c 'import json,sys;print(json.loads(sys.stdin.read(),strict=False).get("id",""))')
    echo "   created + published -> id=$newid (attached: ${dest_ids:-none})"
    continue
  fi

  # UPDATE existing: publish a new version, then ensure attachments.
  body=$(python3 -c "
import json
t=json.load(open('transformations.json'))['transformations'][$i]
print(json.dumps({
  'name': t['name'],
  'description': t.get('description',''),
  'code': open(t['file']).read(),
  'language': t['language'],
}))")

  if $DRY; then
    echo "   [dry-run] POST $API/transformations/$id?publish=true  (publish), attach: ${dest_ids:-none}"
    continue
  fi

  resp=$(curl -s -w "\n%{http_code}" \
    -H "Authorization: Bearer ${RUDDERSTACK_ACCESS_TOKEN}" \
    -H "Content-Type: application/json" \
    -X POST "$API/transformations/$id?publish=true" -d "$body")
  http=$(printf '%s' "$resp" | tail -1); payload=$(printf '%s' "$resp" | sed '$d')
  if [[ "$http" != 2* ]]; then echo "   ERROR (HTTP $http): $payload" >&2; exit 1; fi
  vid=$(printf '%s' "$payload" | python3 -c 'import json,sys;print(json.loads(sys.stdin.read(),strict=False).get("versionId",""))' 2>/dev/null || true)
  echo "   published -> versionId=${vid:-?}"

  for d in $dest_ids; do
    dhttp=$(curl -s -o /dev/null -w "%{http_code}" \
      -H "Authorization: Bearer ${RUDDERSTACK_ACCESS_TOKEN}" \
      -H "Content-Type: application/json" \
      -X POST "$API/workspaces/$WORKSPACE_ID/transformations/$id/connectToDestination" \
      -d "{\"destinationId\":\"$d\"}")
    if [[ "$dhttp" == 2* ]]; then echo "   connected -> destination $d"; else echo "   WARN: connectToDestination $d returned HTTP $dhttp" >&2; fi
  done
done

echo "Sync complete."
