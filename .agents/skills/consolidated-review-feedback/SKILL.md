---
name: consolidated-review-feedback
description: >
  Fetches all open and merged PRs labeled Frontend or Backend since a given date,
  analyzes top-level code review comments, and produces a consolidated report of
  recurring feedback themes. Use when asked to summarize code review feedback,
  identify patterns in PR reviews, or audit what reviewers have been flagging.
  Triggers on: "summarize review feedback", "what are reviewers flagging",
  "consolidated feedback", "code review patterns", "/consolidated-review-feedback".
compatibility:
  requires:
    - gh
---

# Consolidated Review Feedback

Fetch PR review comments for the specified label and date range, then synthesize a
structured report of recurring issues grouped by theme.

## Command Syntax

```
/review-feedback [frontend|backend] [--since YYYY-MM-DD] [--limit N]
```

**Argument parsing:**

- First arg matching `frontend` or `backend` (case-insensitive) → label filter (required)
- `--since YYYY-MM-DD` → only include PRs created on or after this date (default: 30 days ago)
- `--limit N` → max PRs per state to fetch (default: 30; applies separately to open and merged)
- If the label arg is missing, ask the user before proceeding

## Execution Steps

### 1. Resolve GitHub auth

Run:

```bash
gh repo view --json nameWithOwner
```

If the command fails or returns an error, switch accounts and retry:

```bash
gh auth switch --user mattfc-ct
gh repo view --json nameWithOwner
```

Extract `nameWithOwner` (e.g. `codeandtheory/national-review`) for use in API calls.

### 2. Compute the since date

If `--since` was not provided, calculate 30 days before today (`YYYY-MM-DD` format) using:

```bash
date -v-30d +%Y-%m-%d       # macOS
date -d '-30 days' +%Y-%m-%d # Linux fallback
```

### 3. Fetch PRs — open and merged

Run both commands, then merge and deduplicate the results by `number`:

```bash
LABEL="Frontend"   # or "Backend"
LIMIT=30

gh pr list --label "$LABEL" --state open   --limit "$LIMIT" \
  --json number,title,url,createdAt,mergedAt,author

gh pr list --label "$LABEL" --state merged --limit "$LIMIT" \
  --json number,title,url,createdAt,mergedAt,author
```

Filter the combined list to PRs where `createdAt >= --since` date. Sort descending by
number. If no PRs are found, report this clearly and stop.

### 4. Fetch comments for each PR

For each PR number, run both calls and combine the results:

**Inline review comments** (code-level, with file context):

```bash
gh api repos/{owner}/{repo}/pulls/{number}/comments \
  --jq '[.[] | select(.in_reply_to_id == null) | {
    type: "inline",
    body,
    path,
    diff_hunk,
    author: .user.login,
    author_type: .user.type,
    url: .html_url,
    created_at
  }]'
```

**General PR comments** (conversation-level):

```bash
gh api repos/{owner}/{repo}/issues/{number}/comments \
  --jq '[.[] | {
    type: "general",
    body,
    path: null,
    diff_hunk: null,
    author: .user.login,
    author_type: .user.type,
    url: .html_url,
    created_at
  }]'
```

**Filter out bots** from both streams — drop any comment where:

- `author_type == "Bot"`, OR
- `author` matches: `github-actions`, `vercel`, `dependabot`, `renovate`, `codecov`,
  `github-advanced-security`, or any login ending in `[bot]`

Attach `pr_number`, `pr_title`, and `pr_url` to every comment object.

### 5. Synthesize the report

Pass the full aggregated comment list to yourself for analysis. Use the following
categories — assign each comment to the best-fit category, or create a new one if
none fit:

- **Naming** — prop names, variable names, function names, file names
- **TypeScript / Types** — missing types, use of `any`, incorrect generics, Zod schemas
- **Component Structure** — sub-render functions, component decomposition, file organization
- **State Management** — unnecessary state, derivative state, multiple useState vs useReducer
- **Imports / Exports** — barrel files, default exports, import paths, import order
- **Testing** — missing tests, missing stories, test quality, assertion coverage
- **Accessibility** — ARIA misuse, missing keyboard handling, semantic HTML
- **Styling** — CSS vs JS for layout, class joining, hardcoded values
- **Performance** — unnecessary renders, missing memoization, large bundles
- **Security** — unvalidated input, XSS risk, exposed secrets
- **Code Quality** — complexity, duplication, dead code, comments

For each comment:

1. Identify the core issue being raised (not just the tone or length)
2. Assign it to a category
3. Note whether it is a one-off or part of a recurring pattern

Group into issues: comments making the same point in the same category should be
collapsed into a single issue entry. Count how many distinct PRs each issue appears in.

Mark any issue appearing in **3 or more PRs** as high-frequency.

### 6. Output the report

Print the report in this exact structure:

```
# Consolidated Code Review Feedback
Scope: [Frontend | Backend]
Period: [since date] → [today]
PRs analyzed: N ([X merged, Y open])
Top-level comments analyzed: N

---

## High-Frequency Issues ([3+ PRs])

### 1. [Issue title] ([N PRs])
[One sentence describing what the issue is — not a category label, but the actual
problem reviewers are raising.]
Seen in: #NNN, #NNN, #NNN

### 2. ...

---

## Breakdown by Category

### [Category Name] ([N comments across M PRs])

- **[Issue title]** — [One sentence describing what the issue actually is and why
  reviewers flagged it.]
  Seen in: #NNN, #NNN

- **[Issue title]** — [One sentence description.]
  Seen in: #NNN

[Repeat for each category that has at least one comment. Omit empty categories.]

---

## Per-PR Summary

| PR | Title | Comments | Themes flagged |
|----|-------|----------|----------------|
| #NNN | [title] | N | Naming, Types, ... |
```

## Output Rules

- In the High-Frequency section, list issues ordered by PR count descending
- In the Breakdown, order categories by total comment count descending
- In the Per-PR table, order by PR number descending
- Never include specific file paths, line numbers, or diff content in the output —
  describe the issue conceptually
- If a category has only one comment and it is not high-frequency, still include it —
  do not silently drop low-frequency feedback
- If fewer than 5 PRs are found, note this at the top and suggest widening `--since`
  or removing the label filter
- If a PR has zero non-bot comments after filtering, exclude it from the count and
  note how many PRs were skipped for this reason
