# PR Template Reference

## Exact Template Structure

```markdown
# Related Tickets

# Description

# What Changed

# Validation

# Risks
```

## Compliance Rules

- ✅ All 5 sections present in this exact order
- ✅ Headers use exact format: `# Section Name`
- ✅ All sections filled with actual content
- ❌ No extra sections or structural modifications
- ❌ No reordering of sections
- ❌ No HTML comment placeholders in output
- ❌ No omitted sections

## File Path → Change Category Mapping

| Path pattern                       | Category       |
| ---------------------------------- | -------------- |
| `src/components/`, `components/`   | UI Components  |
| `src/api/`, `api/`, `backend/`     | API / Backend  |
| `src/pages/`, `pages/`             | Pages / Routes |
| `database/`, `migrations/`         | Database       |
| `package.json`, `requirements.txt` | Dependencies   |
| `config/`, `.env*`                 | Configuration  |
| `test/`, `spec/`, `__tests__/`     | Tests          |
| `docs/`, `README.md`               | Documentation  |

## Code Pattern → Change Type Mapping

| Pattern                  | Change type                   |
| ------------------------ | ----------------------------- |
| New files                | Feature addition              |
| Deleted files            | Feature removal / refactoring |
| Modified imports         | Dependency change             |
| Function/class renames   | Refactoring                   |
| Schema definitions       | Data model change             |
| Route/endpoint additions | API interface change          |

## Validation Suggestions by Change Type

| Change type   | Suggested validation                          |
| ------------- | --------------------------------------------- |
| UI            | Screenshots, visual regression, cross-browser |
| API           | curl examples, Postman, contract tests        |
| Database      | Migration dry-run, data validation            |
| Configuration | Environment-specific smoke test               |
| Tests         | Run suite, check coverage report              |
| Documentation | Review rendered output, validate links        |
