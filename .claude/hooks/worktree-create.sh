#!/usr/bin/env bash
set -euo pipefail

INPUT=$(cat)
NAME=$(echo "$INPUT" | jq -r '.name // empty')
if [ -z "$NAME" ]; then
  echo "WorktreeCreate hook: missing name in input" >&2
  exit 1
fi

DIR="$CLAUDE_PROJECT_DIR/.claude/worktrees/$NAME"

git -C "$CLAUDE_PROJECT_DIR" worktree add "$DIR" -b "$NAME" >&2

for envfile in .env .env.development .env.production; do
  src="$CLAUDE_PROJECT_DIR/$envfile"
  dst="$DIR/$envfile"
  [ -f "$src" ] && cp "$src" "$dst"
done

cd "$DIR"
pnpm install >&2
pnpm typegen >&2

echo "$DIR"
