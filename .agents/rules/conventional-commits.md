# Commit Message Format

All commit messages must follow the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification.

## Structure

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

## Types

| Type       | Use for                                     |
| ---------- | ------------------------------------------- |
| `feat`     | A new feature                               |
| `fix`      | A bug fix                                   |
| `docs`     | Documentation changes only                  |
| `style`    | Formatting, whitespace — no logic change    |
| `refactor` | Code restructuring — no feature or fix      |
| `test`     | Adding or updating tests                    |
| `chore`    | Maintenance, dependency updates, tooling    |
| `perf`     | Performance improvements                    |
| `ci`       | CI/CD configuration changes                 |
| `build`    | Build system or external dependency changes |

## Rules

- **description**: lowercase, imperative mood, no trailing period (`add login form`, not `Added login form.`)
- **scope**: optional noun in parentheses describing the affected area — `feat(auth): add login form`
- **body**: use to explain _why_, not _what_; separate from description with a blank line
- **breaking changes**: append `!` after type/scope — `feat!: remove legacy API` — and/or add a `BREAKING CHANGE:` footer
- **scope**: a scope should be included where relevant. If this is related to a specific ticket, use the ticket number as the scope (eg `feat(NR-123): whatever`)
