---
name: pr
description: >
  Generates a structured pull request summary using a strict 5-section template (Related Tickets,
  Description, What Changed, Validation, Risks). Use when creating or summarizing a pull request,
  writing a PR description, or preparing code for review. Triggers automatically when the user is
  on a feature branch and asks to "create a PR", "write a pull request", "make a PR",
  "summarize my changes for review", or "open a pull request".
disable-model-invocation: true
compatibility:
  requires:
    - git
    - gh
---

# PR Summary Generator

Generate a comprehensive PR summary following the 5-section template. See `references/template.md`
for the exact structure and `references/examples.md` for complete examples.

## Default Branch

**DEFAULT TARGET BRANCH IS `develop`** — not `main`, not `master` — unless explicitly specified.

## Command Syntax

```
/pr [target-branch] [jira-tickets] [--create] [--analysis]
```

**Argument parsing:**

- First arg containing `/` or matching `develop|staging|master|main` → branch name
- First arg matching `[A-Z]{2,10}-\d+` → Jira ticket
- Second arg → always Jira tickets
- `--create` → auto-create PR via GitHub CLI
- `--analysis` → enhanced technical analysis in Description section

## Execution Steps

1. **Parse args** — extract target branch (default: `develop`), Jira tickets, flags
2. **Determine commit range** — use smart logic:
   - Check for prior merged PRs: `gh pr list --head [current-branch] --state merged --limit 1`
   - If found, get merge commit: `gh pr view [pr-number] --json mergeCommit`
   - Use `[merge-commit-hash]..HEAD` for incremental analysis
   - Fallback: `[target-branch]...HEAD`
3. **Gather data:**
   ```bash
   git status
   git diff [commit-range]
   git log [commit-range] --format="%s %b"
   git diff --name-only [commit-range]
   ```
4. **Extract Jira tickets** from commit subjects and bodies using patterns:
   - `[A-Z]{2,10}-\d+` — standalone (e.g. `PROJ-123`)
   - `Jira:\s*PROJ-123` — explicit prefix
   - `\[PROJ-123\]` — bracketed
   - Search both subject AND body; deduplicate; merge with command-provided tickets
5. **Generate summary** using the exact template (see `references/template.md`)
6. **If `--create`:** create PR via GitHub CLI (see GitHub CLI section below)

## Shell Permissions

Every shell call during this command **MUST** use `required_permissions: ["all"]` to disable the
sandbox and avoid TLS issues with GitHub CLI.

## Template Output (Required)

Output the summary in a markdown code block using this **exact** structure — no exceptions:

```markdown
# Related Tickets

# Description

# What Changed

# Validation

# Risks
```

Full compliance rules and section guidance are in `references/template.md`.

## Section Guidelines

### Related Tickets

- Format each ticket as a link: `[PROJ-123](https://codeandtheory.atlassian.net/browse/PROJ-123)`
- If none found, leave section empty for manual addition

### Description

- 2–3 sentences on business value and user impact
- Avoid implementation details
- With `--analysis`: include technical breakdown of approach

### What Changed

- Group by category (Components, API, Configuration, Tests, etc.)
- Cover 8–12 most important files
- Note new/modified/deleted; include line counts for significant changes

### Validation

- Tailor to change type (UI → screenshots; API → curl/Postman; DB → migration testing)
- Use GitHub checkbox format: `- [ ] Step`
- Include specific commands when applicable

### Risks

- Max 4–6 bullet points, highest-impact risks first
- Cover: breaking changes, DB migrations, env vars, critical dependencies
- Skip minor risks; focus on deployment blockers and rollback considerations

## GitHub CLI Integration (`--create` flag)

1. **Check prerequisites:**
   ```bash
   which gh
   gh auth status
   git rev-parse --abbrev-ref HEAD@{upstream}
   ```
2. **Apply smart commit range** (same logic as above)
3. **Generate PR title** from first commit subject or overall change summary
4. **Create PR:**
   ```bash
   gh pr create \
     --base [target-branch] \
     --head [current-branch] \
     --title "[Generated Title]" \
     --body "[Generated PR Summary]" \
     --assignee @me
   ```
5. **Error handling:**
   - `gh` not installed → provide install instructions
   - Not authenticated → `gh auth login`
   - Branch not pushed → `git push -u origin [current-branch]`
   - PR already exists → show link

6. **Success output:**

   ```
   ✅ Pull Request Created Successfully!

   PR #123: feat(auth): Add OAuth integration
   URL: https://github.com/org/repo/pull/123
   Base: develop ← Head: feature/oauth
   Status: Open
   ```

## Pre-Execution Checklist

Before running, verify:

- [ ] Target branch is `develop` unless explicitly overridden
- [ ] Template will have exactly 5 sections in order: Related Tickets, Description, What Changed, Validation, Risks
- [ ] No HTML comment placeholders in output
- [ ] No extra or reordered sections
