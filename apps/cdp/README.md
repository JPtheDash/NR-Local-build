# CDP — RudderStack workspace config

Infrastructure-as-code for the National Review RudderStack CDP workspaces.
Sources, destinations, and connections are managed with the
[`rudderlabs/rudderstack`](https://registry.terraform.io/providers/rudderlabs/rudderstack/latest)
Terraform provider. Transformations are authored in TypeScript under `src/`,
bundled with esbuild, and pushed via the Transformations API (the provider has
no transformation resource). The data catalog + tracking plans (the nri-events
and Sanity Content event contracts, validated at the data plane) are managed as
`rudder/v1` YAML in [`catalog/`](catalog/) via `rudder-cli`, because the
provider has no catalog resources either.

This package was migrated from the standalone `National-Review/rudderstack-terraform`
repo (locally `cdp-config`). Terraform state and the SSM parameter paths kept
their original `cdp-config` names, so the migration required no state moves or
secret changes.

There are two RudderStack workspaces, each with its own Terraform workspace
(state) and tfvars:

| Env  | RudderStack workspace                       | Terraform workspace | tfvars                       |
| ---- | ------------------------------------------- | ------------------- | ---------------------------- |
| prod | `nationalreview-bstahl` (PRODUCTION)        | `default`           | `terraform/envs/prod.tfvars` |
| dev  | `nationalreview-bstahl - dev` (DEVELOPMENT) | `dev`               | `terraform/envs/dev.tfvars`  |

## Layout

| Path                                | Contents                                                              |
| ----------------------------------- | --------------------------------------------------------------------- |
| `terraform/`                        | Provider, variables, source/destination/connection resources          |
| `terraform/envs/dev.tfvars.example` | Placeholder tfvars template (real `envs/*.tfvars` are gitignored)     |
| `src/`                              | Transformation sources (TypeScript)                                   |
| `transformations.json`              | Transformation manifest (name, description, attached destinations)    |
| `scripts/provision.sh`              | One command: terraform apply + transformation sync + catalog + verify |
| `scripts/sync-transformations.sh`   | Pushes built transformations via the Transformations API              |
| `catalog/`                          | Data catalog + tracking plan YAML + `sync.sh` (rudder-cli-based)      |

## Prerequisites

- Terraform >= 1.10 (`brew install hashicorp/tap/terraform`)
- pnpm (workspace root `pnpm install` brings in esbuild + typescript)
- AWS credentials for the state backend (see [State](#state))
- A RudderStack **personal access token** for the target workspace
  (dashboard → Settings → Personal access tokens)

## One command to (re)provision everything

`scripts/provision.sh` does the whole thing — terraform apply **plus** the
transformation build/push and destination attachment (which Terraform can't do)
— with streamed logs and a clear success/failure summary (also written to
`logs/`, gitignored):

```sh
RUDDERSTACK_ACCESS_TOKEN=<pat> ./scripts/provision.sh <dev|prod>
./scripts/provision.sh <dev|prod> <pat>       # token as an argument instead
./scripts/provision.sh <dev|prod>             # prompts for the token
./scripts/provision.sh <dev|prod> --dry-run   # preview only: init + plan + sync preview
```

The first argument selects the environment; it picks the Terraform workspace and
`terraform/envs/<env>.tfvars`, and a preflight check refuses to run if the
token's RudderStack workspace doesn't match (so you can't apply prod with a dev
token, or vice versa).

## Everyday workflow

For incremental infra edits you usually just use Terraform directly from
`apps/cdp`:

```sh
terraform -chdir=terraform plan -var-file=envs/dev.tfvars
terraform -chdir=terraform apply -var-file=envs/dev.tfvars
```

If you changed transformation code or attachments:

```sh
pnpm build                          # bundle src/*.ts -> dist/*.js
pnpm sync:transformations           # push + publish + attach
```

If you changed the event contract (catalog YAML): `pnpm sync:catalog`.

A fresh checkout shows **no changes** against the live workspace.

## Secrets

No secrets live in this repo. Real values are stored in **AWS SSM Parameter
Store** under `/cdp-config/<env>/...` and reassembled at runtime (CI does this
automatically; locally, copy `terraform/envs/dev.tfvars.example` and fill it in,
or export `TF_VAR_*`). **Never commit `*.tfvars` or `*.tfstate`** — both are
gitignored.

To rotate a credential, update SSM (not the repo):

```sh
aws ssm put-parameter --overwrite --type SecureString \
  --name /cdp-config/prod/tfvars/sanity_write_token --value '<token>'
aws ssm put-parameter --overwrite --type SecureString \
  --name /cdp-config/prod/rudderstack-access-token --value '<pat>'
```

## State

State lives in the shared **S3 backend** configured in `terraform/provider.tf`
(`s3://nri-terraform-state-495599779092`, key `cdp-config/terraform.tfstate` —
the key predates the move into this monorepo and is deliberately unchanged).
The bucket is private, versioned, and SSE-encrypted, with S3-native lockfile
locking. State holds plaintext secrets — that's why the bucket is locked down.
The two Terraform workspaces map to two state keys:

```
cdp-config/terraform.tfstate            # default workspace = prod
env:/dev/cdp-config/terraform.tfstate   # dev workspace
```

The bucket and the CI IAM role are created by
[`aws-infrastructure/bootstrap`](https://github.com/National-Review/aws-infrastructure/tree/main/bootstrap).

## Continuous deployment (GitHub Actions)

`.github/workflows/cdp-terraform.yml` runs this package in CI, authenticating
to AWS via GitHub OIDC (role `github-actions-tf-rudderstack`) — no static AWS
keys. Secrets are pulled at runtime from SSM, so nothing sensitive lives in
GitHub:

| SSM parameter                                | Contents                                                                                                    |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `/cdp-config/<env>/tfvars/<variable_name>`   | one parameter per Terraform variable in `envs/<env>.tfvars`                                                 |
| `/cdp-config/<env>/rudderstack-access-token` | the RudderStack PAT for that workspace                                                                      |
| `/cdp-config/<env>/web-app-base-url`         | the news web app base URL (relay route paths are appended in `destinations.tf`) → `TF_VAR_web_app_base_url` |
| `/cdp-config/<env>/cdp-content-relay-secret` | the content-relay shared secret → `TF_VAR_cdp_content_relay_secret`                                         |
| `/cdp-config/<env>/vercel-auth-bypass`       | Vercel Deployment Protection bypass token (`x-vercel-protection-bypass`) → `TF_VAR_vercel_auth_bypass`      |
| `/cdp-config/<env>/snowflake-private-key`    | PKCS#8 key for RUDDERSTACK_USER → `TF_VAR_snowflake_cdp_private_key`                                        |

It runs by **manual dispatch only** — nothing runs automatically on push.
Actions tab → _CDP Terraform (RudderStack)_ → _Run workflow_: choose
`environment` (dev/prod) and `action` (plan/apply). Dispatch it from the
`develop` branch — the OIDC role's trust policy is scoped to
`refs/heads/develop`, so a run from any other ref cannot assume the AWS role.

The job fetches the env's per-variable tfvars parameters + token from SSM,
reassembles `terraform/envs/<env>.tfvars`, then runs
`./scripts/provision.sh <env>` (apply) or `--dry-run` (plan) — the same full
flow as local: terraform + transformation build/sync + catalog sync + a
convergence check.

## Transformations

Authored in TypeScript in `src/` (one entry per transformation plus shared
modules like `mapEventToSanity.ts`), bundled to self-contained ESM in `dist/`
(gitignored — built JS is never committed) and published by
`scripts/sync-transformations.sh` per the `transformations.json` manifest.

Destination _attachments_ are managed too: the sync connects each
transformation to the destinations in its manifest `attachedDestinationNames`
via RudderStack's internal `connectToDestination` endpoint (undocumented, but
it's the call the dashboard makes — the public API can't set attachments). The
sync only _adds_ attachments listed in the manifest; it does not prune ones
removed from it.
