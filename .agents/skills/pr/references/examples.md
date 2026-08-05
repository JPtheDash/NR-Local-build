# PR Examples

## Feature Addition

```markdown
# Related Tickets

[DIAGEO-5005](https://codeandtheory.atlassian.net/browse/DIAGEO-5005)

# Description

Implements OAuth2 authentication flow with Google and GitHub providers. Users can now sign in
using their existing social accounts instead of creating new credentials. Includes proper token
handling, refresh mechanisms, and security validations.

# What Changed

**Authentication Components:**

- `src/components/auth/OAuthButton.tsx` - New OAuth login button component
- `src/components/auth/LoginForm.tsx` - Updated to include OAuth options

**API Routes:**

- `src/app/api/auth/google/route.ts` - Google OAuth handler (new file)
- `src/app/api/auth/github/route.ts` - GitHub OAuth handler (new file)

**Configuration:**

- `package.json` - Added `next-auth`, `@auth/core` dependencies
- `.env.example` - Added `GOOGLE_CLIENT_ID`, `GITHUB_CLIENT_ID` variables

# Validation

- [ ] Test login flow with Google OAuth in browser
- [ ] Test login flow with GitHub OAuth in browser
- [ ] Verify token refresh works after expiration
- [ ] Check that user profiles are properly created/updated on first login
- [ ] Run authentication test suite: `npm run test:auth`
- [ ] Validate redirect handling for unauthorized access attempts

# Risks

- **Database Migration**: New `user_providers` table required — must run migration before deployment
- **Breaking Change**: Existing local-auth users need a migration path to OAuth
- **New Env Vars**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` required in all environments
- **Dependencies**: `next-auth` and `@auth/core` require security audit before production use
```

---

## Bug Fix

```markdown
# Related Tickets

[DIAGEO-4567](https://codeandtheory.atlassian.net/browse/DIAGEO-4567)

# Description

Fixes a race condition in shopping cart calculation that caused incorrect totals when multiple
items were added rapidly. The issue occurred when rapid clicks triggered overlapping API calls,
leading to inconsistent state updates.

# What Changed

**Core Logic:**

- `src/lib/cart-calculations.ts` - Added mutex lock for concurrent cart operations
- `src/hooks/useCart.ts` - Debounced rapid state updates (300ms window)

**Tests:**

- `src/__tests__/cart-calculations.test.ts` - Added 4 race condition test cases

# Validation

- [ ] Test rapid clicking of "Add to Cart" button (10+ clicks/second)
- [ ] Verify cart totals are accurate with multiple concurrent item additions
- [ ] Run cart calculation test suite: `npm run test:cart`
- [ ] Test in Chrome, Firefox, and Safari
- [ ] Test on slow network (Chrome DevTools throttling)

# Risks

- **Regression**: Mutex locks could break single-item cart additions — test the happy path thoroughly
- **Performance**: Lock mechanism may impact high-traffic cart operations — monitor under load
```

---

## Command Examples

```bash
# Default: compare against develop, auto-extract Jira tickets
/pr

# Explicit branch
/pr develop
/pr origin/staging

# Include specific Jira ticket (adds to auto-extracted ones)
/pr DIAGEO-5005
/pr develop DIAGEO-5005
/pr origin/staging DIAGEO-5005,DIAGEO-4567

# Auto-create PR
/pr --create
/pr main --create
/pr develop PROJ-123 --create

# Enhanced technical analysis in Description section
/pr --analysis
/pr --create --analysis
```

## Commit Messages That Trigger Jira Extraction

```
feat(auth): Add OAuth integration
Jira: AUTH-123

fix: Resolve cart calculation bug CART-456

docs: Update API documentation [DOC-789]

refactor(ui): Improve button component
Jira: UI-101, UX-202
```
