#!/usr/bin/env bash
#
# provision.sh — (re)provision a RudderStack workspace from apps/cdp, per environment.
# Runs, in order:
#   1. preflight  — terraform/pnpm present, token valid, env↔token match, tfvars present
#   2. terraform  — init + select workspace + apply (sources, destinations, connections)
#   3. transforms — pnpm build + scripts/sync-transformations.sh (push code + attach)
#   4. catalog    — catalog/sync.sh (data catalog + tracking plan + source link)
#   5. verify     — terraform plan should report "no changes"
#
# Two environments = two RudderStack workspaces, each with its own Terraform workspace
# (state) and tfvars:
#   prod -> terraform workspace "default", terraform/envs/prod.tfvars, the PRODUCTION token
#   dev  -> terraform workspace "dev",     terraform/envs/dev.tfvars,  the DEVELOPMENT token
# The token must match the requested env (checked against the workspace's environment),
# so you cannot apply prod vars against the dev workspace or corrupt prod state.
#
# Usage:
#   RUDDERSTACK_ACCESS_TOKEN=<pat> ./scripts/provision.sh <dev|prod>
#   ./scripts/provision.sh <dev|prod> <pat>
#   ./scripts/provision.sh <dev|prod>                 # prompts for the token if not set
#   ./scripts/provision.sh <dev|prod> --dry-run       # init + plan + sync preview; changes nothing
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# ---- args ----
DRY=false
TOKEN_ARG=""
ENVNAME=""
for a in "$@"; do
  case "$a" in
    --dry-run) DRY=true ;;
    -h|--help) sed -n '2,25p' "$0"; exit 0 ;;
    dev|prod) ENVNAME="$a" ;;
    *) TOKEN_ARG="$a" ;;
  esac
done

[[ -n "$ENVNAME" ]] || { echo "ERROR: specify the environment: ./scripts/provision.sh <dev|prod>" >&2; exit 1; }
TFVARS="envs/${ENVNAME}.tfvars"   # relative to terraform/ (terraform runs with -chdir)
TF_WS=$([[ "$ENVNAME" == "prod" ]] && echo "default" || echo "$ENVNAME")
EXPECT_ENV=$([[ "$ENVNAME" == "prod" ]] && echo "PRODUCTION" || echo "DEVELOPMENT")

# ---- token (resolve before logging so the prompt stays clean) ----
if [[ -z "${RUDDERSTACK_ACCESS_TOKEN:-}" ]]; then
  if [[ -n "$TOKEN_ARG" ]]; then
    RUDDERSTACK_ACCESS_TOKEN="$TOKEN_ARG"
  else
    read -rsp "RudderStack ${ENVNAME} access token: " RUDDERSTACK_ACCESS_TOKEN; echo
  fi
fi
export RUDDERSTACK_ACCESS_TOKEN
[[ -n "${RUDDERSTACK_ACCESS_TOKEN:-}" ]] || { echo "ERROR: no access token provided." >&2; exit 1; }

# ---- logging ----
mkdir -p logs
LOG="logs/provision-${ENVNAME}-$(date +%Y%m%d-%H%M%S).log"
exec > >(tee -a "$LOG") 2>&1

STEP="startup"
trap 'rc=$?; if [[ $rc -ne 0 ]]; then
  echo ""; echo "================  PROVISION FAILED  ================"
  echo "  env         : $ENVNAME"
  echo "  failed step : $STEP"
  echo "  exit code   : $rc"
  echo "  full log    : $LOG"
  echo "===================================================="
fi' EXIT

banner() { echo ""; echo "===== $* ====="; }

# ---- 1. preflight ----
STEP="preflight"; banner "1/5 Preflight ($ENVNAME)"
command -v terraform >/dev/null || { echo "ERROR: terraform not found (brew install hashicorp/tap/terraform)" >&2; exit 1; }
command -v pnpm >/dev/null || { echo "ERROR: pnpm not found (needed to build transformations)" >&2; exit 1; }
echo "  $(terraform version | head -1)"
[[ -f "terraform/$TFVARS" ]] || { echo "ERROR: terraform/$TFVARS not found (cp terraform/envs/dev.tfvars.example terraform/$TFVARS and fill it in)." >&2; exit 1; }

WS_JSON=$(curl -fsS -H "Authorization: Bearer $RUDDERSTACK_ACCESS_TOKEN" https://api.rudderstack.com/v2/workspace) \
  || { echo "ERROR: access token rejected by the RudderStack API." >&2; exit 1; }
echo "$WS_JSON" | python3 -c "import json,sys; w=json.load(sys.stdin)['workspace']; print('  workspace: %s (%s)  region=%s  env=%s' % (w['name'], w['id'], w['region'], w['environment']))"

# Guard: the token's workspace environment MUST match the requested env. This is what
# prevents applying prod tfvars (and prod state) with the dev token, or vice versa.
ACTUAL_ENV=$(echo "$WS_JSON" | python3 -c "import json,sys; print(json.load(sys.stdin)['workspace']['environment'])")
if [[ "$ACTUAL_ENV" != "$EXPECT_ENV" ]]; then
  echo "ERROR: env mismatch — requested '$ENVNAME' (expects $EXPECT_ENV) but the token's workspace is $ACTUAL_ENV." >&2
  echo "       Use the $EXPECT_ENV workspace's token for '$ENVNAME'. Aborting to protect state." >&2
  exit 1
fi
$DRY && echo "  MODE: dry-run (no changes will be made)"

# ---- 2. terraform ----
STEP="terraform init"; banner "2/5 Terraform init"
terraform -chdir=terraform init -input=false

STEP="terraform workspace"; banner "2/5 Terraform workspace -> $TF_WS"
terraform -chdir=terraform workspace select "$TF_WS" 2>/dev/null || terraform -chdir=terraform workspace new "$TF_WS"
echo "  workspace: $(terraform -chdir=terraform workspace show)"

if $DRY; then
  STEP="terraform plan"; banner "2/5 Terraform plan (dry-run)"
  terraform -chdir=terraform plan -input=false -var-file="$TFVARS"
else
  STEP="terraform apply"; banner "2/5 Terraform apply"
  terraform -chdir=terraform apply -input=false -auto-approve -var-file="$TFVARS"
fi

# ---- 3. transformations ----
STEP="transformations build"; banner "3/5 Transformations build (TS -> dist/)"
pnpm run build

STEP="transformations sync"; banner "3/5 Transformations (code + attachments)"
if $DRY; then
  ./scripts/sync-transformations.sh --dry-run
else
  ./scripts/sync-transformations.sh
fi

# ---- 4. data catalog + tracking plan ----
STEP="catalog sync"; banner "4/5 Data catalog + tracking plan"
if $DRY; then
  ( cd catalog && ./sync.sh --dry-run )
else
  ( cd catalog && ./sync.sh )
fi

# ---- 5. verify ----
STEP="verify"; banner "5/5 Verify convergence"
if $DRY; then
  echo "  (skipped in dry-run)"
else
  set +e
  terraform -chdir=terraform plan -input=false -var-file="$TFVARS" -detailed-exitcode -no-color >/dev/null 2>/tmp/provision-plan.err
  PRC=$?
  set -e
  case $PRC in
    0) echo "  terraform: no changes — configuration matches the workspace" ;;
    2) echo "  WARN: terraform still reports pending changes — run 'terraform -chdir=terraform plan -var-file=$TFVARS' to inspect" ;;
    *) echo "  ERROR running terraform plan:" >&2; cat /tmp/provision-plan.err >&2; exit 1 ;;
  esac
  rm -f /tmp/provision-plan.err
fi

# ---- summary ----
STEP="done"
COUNT=$(terraform -chdir=terraform state list 2>/dev/null | wc -l | tr -d ' ')
echo ""
if $DRY; then
  echo "================  DRY-RUN COMPLETE ($ENVNAME)  ================"
  echo "  No changes made. Re-run without --dry-run to apply."
else
  echo "================  PROVISION SUCCEEDED ($ENVNAME)  ================"
  echo "  terraform workspace         : $(terraform -chdir=terraform workspace show)"
  echo "  terraform-managed resources : $COUNT"
  echo "  transformations             : synced + attached"
  echo "  catalog + tracking plan     : applied + linked to source"
fi
echo "  log: $LOG"
echo "===================================================="
