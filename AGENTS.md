<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# Pull Request Template

When creating a pull request with `gh pr create`, always use the following body structure exactly — do not substitute your own format:

```
# Related Tickets

<!--- Please include links to any JIRA tickets related to this PR -->

# Description

<!-- Please describe in your own words what this PR is intended to do -->

# Validation

<!-- How should a reviewer with limited context be able to prove this change 'does what it says on the tin'? -->
<!-- Please include any type of expected results whether screenshots or output to compare. -->

# Risks

<!-- Are there any considerations at all regarding possible regressions, dependencies, build, rollout, etc -->
```

Fill in each section based on the changes in the PR. Leave the HTML comment hints in place so reviewers know what belongs in each section.
