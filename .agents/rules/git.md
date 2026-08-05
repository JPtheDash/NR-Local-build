---
description: Git workflow conventions — branching, PRs, and protected branch rules.
alwaysApply: true
---

# Git

## Base Branch

Always branch off `develop`, never `main`. This applies to both manual branches and agent worktrees.

```bash
# ❌ Don't
git checkout -b feat/my-feature main

# ✅ Do
git checkout -b feat/my-feature develop
```

## Pull Requests

All PRs must target `develop` as the base branch. Never open a PR against `main`.

```bash
# ❌ Don't
gh pr create --base main

# ✅ Do
gh pr create --base develop
```

## Protected Branches

Never commit directly to `develop` or `main`. All changes must go through a PR.

## Force Push

Never force push without explicit confirmation from the user. This includes `git push --force` and `git push --force-with-lease`.
