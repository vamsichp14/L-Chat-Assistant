# LIMAS 3.0 + Floating In-Application Assistant (Option B)

This repository contains the LIMAS 3.0 React frontend, Spring Boot Java 21 backend, and the additive **Option-B Floating In-Application Assistant** — a zero-LLM, read-only, role-scoped assistant integrated into the authenticated LIMAS shell.

## What's Included

- **Zero AI API Key:** Deterministic allow-listed intent & alias matching with singular/plural normalization (`user`/`users`, `group`/`groups`, `profile`/`profiles`, `license`/`licenses`), optional connector words (`of`, `the`, `total`, `number`, `please`), and strict rejection of SQL/CRUD/mutation/PII prompts.
- **100% Dynamic Runtime Lookups:** Zero hardcoded usernames, groups, profiles, or business data in the frontend. Arbitrary runtime usernames (letters, numbers, dots, underscores, hyphens, `@`, possessive forms) and group names are extracted at request time, URL-encoded, and resolved against the live backend/database.
- **Record-Specific Deep Links (`assistantFocus=true`):** Assistant answers include safe numeric-ID deep links (no emails, UUIDs, usernames, tokens, or passwords in URLs) that navigate directly to the matching record in `/system-users`, `/users-licenses`, or `/groups`, scroll it into view, focus it, highlight it for `3.5s`, and display an accessible alert banner when a record is missing/stale/unauthorized. Normal navigation without `assistantFocus=true` is unchanged.
- **Session & Security Hygiene:** Reuses the existing `apiClient` (Cognito/OIDC `Bearer`/DPoP/PoP session), keeps chat history strictly in React memory (never `localStorage`), clears transcript and `["assistant"]` TanStack Query cache on logout or user/role change, and renders all text as React nodes (no `dangerouslySetInnerHTML`).

## Structure

- `frontend/` — LIMAS 3.0 React + TypeScript + Vite frontend (`limas-webui-ng`).
  - `src/components/assistant/` — `AssistantWidget.tsx`, `intentCatalog.ts`, `intentMatcher.ts`, `responseFormatter.ts`, `deepLinks.ts`, `AssistantFocusNotice.tsx`, and Jest unit tests (`__tests__/`).
  - `src/hooks/useAssistantSummary.ts`, `src/hooks/useAssistantFocus.ts`
  - `src/services/api/assistant.ts`
  - Minimal integration inside `src/components/layout/AppLayout.tsx` and opt-in `assistantFocus=true` handling in `SystemUsers.tsx`, `UsersAndLicenses.tsx`, and `Groups.tsx`.
- `backend/` — Spring Boot multi-module Maven backend (`limas-date-issues`).
  - `AssistantController.java`, `IassistantService.java`, `AssistantServiceImpl.java`, `AssistantQueryException.java`
  - Flat, minimal-field DTOs with safe numeric `resourceId` only (`AssistantSummaryDto`, `AssistantNamedListDto`, `AssistantUserStatusDto`, `AssistantLicenseListDto`, `AssistantGroupUsersDto`)
  - Unit & security tests (`AssistantControllerTest.java`, `AssistantServiceImplTest.java`)
- `limas-assistant-analysis-report.md` — Initial read-only architecture analysis report.
- `limas-assistant-option-b-implementation-report.md` — Option-B implementation, contract, security, and test report.

## Running on Another Machine

### 1. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev
```

Production build:
```bash
npm run build
```

Assistant Jest unit tests (3 suites, 17 tests):
```bash
npx jest --config '{"preset":"ts-jest","testEnvironment":"node","moduleNameMapper":{"^@/(.*)$":"<rootDir>/src/$1"},"transform":{"^.+\\.tsx?$":["ts-jest",{"diagnostics":false}]},"testMatch":["**/src/components/assistant/__tests__/*.test.ts"]}'
```

*(Update `frontend/public/config.js` with your environment's Cognito/OIDC and `API.BASE_URL` settings as usual.)*

### 2. Backend (`backend/`)
Requires **JDK 21** and access to the internal KPIT Maven repository for `kpit-parent-pom:2.8.0-SNAPSHOT`.
```bash
cd backend
mvn clean install
```

Run assistant unit & security tests:
```bash
mvn -pl limas-service -Dtest=AssistantControllerTest,AssistantServiceImplTest test
```

> **Note:** Legacy hardcoded AWS/Azure keys in 4 `application.properties` files were replaced with placeholders (`<REPLACE_WITH_...>`) in this repository to satisfy GitHub secret scanning. Supply real values via environment variables or local config when deploying.

## Supported Questions

### Aggregate Counts
- `How many system users?` / `Count of system user` / `Total number of system users` / `What is the system user count?`
- `How many disabled system users?`
- `How many user groups?` / `Count of user group`
- `How many profiles?` / `Total number of profiles`
- `How many floating licenses?`
- `How many standard licenses?`
- `Show summary`

### Parameterized Runtime Lookups
- `How many groups are assigned to <username>?`
- `Which groups are assigned to <username>?`
- `Which profiles are assigned to <username>?`
- `Is <username> active or disabled?`
- `What licenses does <username> have?` / `<username>'s licenses` / `List licenses for <username>` / `Does <username> have a license?`
- `When does <username>'s license expire?`
- `Which licenses expire this month?` *(also supports `next month`, `today`, or `YYYY-MM-DD to YYYY-MM-DD`)*
- `How many users are in the <group> group?`
- `Which users belong to the <group> group?`

## Assistant Endpoints (Read-Only `GET` Only)

| Endpoint | `@PreAuthorize` | Deep Link Target |
| :--- | :--- | :--- |
| `GET /limas/api/assistant/summary` | `hasAnyRole('ADMIN', 'SUPERUSER')` | — |
| `GET /limas/api/assistant/users/{username}/groups` | `hasRole('ADMIN')` | `/system-users?userId=<id>&assistantFocus=true` |
| `GET /limas/api/assistant/users/{username}/profiles` | `hasRole('ADMIN')` | `/system-users?userId=<id>&assistantFocus=true` |
| `GET /limas/api/assistant/users/{username}/status` | `hasRole('ADMIN')` | `/system-users?userId=<id>&assistantFocus=true` |
| `GET /limas/api/assistant/users/{username}/licenses` | `hasRole('SUPERUSER')` | `/users-licenses?userId=<id>&assistantFocus=true` |
| `GET /limas/api/assistant/users/{username}/license-expiry` | `hasRole('SUPERUSER')` | `/users-licenses?userId=<id>&assistantFocus=true` |
| `GET /limas/api/assistant/groups/{groupName}/users` | `hasAnyRole('ADMIN', 'SUPERUSER')` | `/groups?groupId=<id>&assistantFocus=true` |
| `GET /limas/api/assistant/licenses/expiring?from=YYYY-MM-DD&to=YYYY-MM-DD` | `hasRole('SUPERUSER')` | `/reports` |

- Dual-role callers (`ROLE_ADMIN` + `ROLE_SUPERUSER`) receive global cross-account scope; single-role callers are restricted to their assigned enabled groups/profiles.
- Returns `404` when a target user/group is missing or outside scope, `409` when multiple records match (ambiguous), `400` on invalid date ranges, and `200` with an empty list when matched with no records.
