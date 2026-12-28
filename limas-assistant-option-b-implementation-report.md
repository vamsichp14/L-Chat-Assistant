# LIMAS 3.0 Floating In-Application Assistant — Option B Implementation Report

**Date:** 2026-12-28  
**Workspace Root:** `E:\MySpace\KPIT\LIMAS-ChatBot\V1\source\`  
**AI API Key Used:** None (zero-LLM deterministic intent/alias MVP)  
**Automation Projects Modified:** None (`E:\MySpace\Projects\limas-test-automation\limas-test-automation` was never accessed or modified)

---

## 1. Files Added

### Backend (`V1/source/LIMAS-New-Backend/limas-date-issues/limas-service/`)
- `src/main/java/com/kpit/limas/service/dto/AssistantSummaryDto.java` — minimal flat aggregate-count DTO (zero PII).
- `src/main/java/com/kpit/limas/service/api/IassistantService.java` — read-only service contract.
- `src/main/java/com/kpit/limas/service/api/impl/AssistantServiceImpl.java` — `@Transactional(readOnly = true)` JPQL `COUNT` implementation with role & account scoping.
- `src/main/java/com/kpit/limas/service/controller/AssistantController.java` — GET-only REST controller exposing `GET /limas/api/assistant/summary` with OpenAPI metadata and `@PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")`.
- `src/test/java/com/kpit/limas/service/service/controller/AssistantControllerTest.java` — MockMvc, method-security, field allow-list, and read-only HTTP method tests.
- `src/test/java/com/kpit/limas/service/api/impl/AssistantServiceImplTest.java` — Mockito unit tests for dual-role, `ADMIN`-only, `SUPERUSER`-only, and missing-email scoping.

### Frontend (`V1/source/limas-webui-ng-pdmaint-2507/`)
- `src/services/api/assistant.ts` — read-only `GET /assistant/summary` wrapper reusing the shared `apiClient` (`10_000` ms timeout).
- `src/components/assistant/intentCatalog.ts` — static allow-listed intent definitions, aliases, role visibility rules, and optional route links.
- `src/components/assistant/intentMatcher.ts` — deterministic normalizer (lowercase, punctuation stripping, whitespace collapsing, polite prefix removal) and exact alias matcher.
- `src/components/assistant/responseFormatter.ts` — plain-text + structured metric row formatter and safe error formatter (`401`, `403`, timeout, `5xx`, empty data).
- `src/hooks/useAssistantSummary.ts` — TanStack Query cache hook (`staleTime: 30_000`, `gcTime: 60_000`, `retry: 0`, `enabled: false`, keyed by sorted role string).
- `src/components/assistant/AssistantWidget.tsx` — floating bottom-right button (`z-40`, `bottom-14 right-5`) + accessible right-side Radix `Sheet` panel, in-memory React state transcript, suggested prompt chips, `ScrollArea`, `Tooltip`, keyboard/Escape handling, and focus management.
- `src/components/assistant/__tests__/intentMatcher.test.ts` — Jest unit tests for normalization, alias matching, mutation/SQL rejection, and role visibility filtering.
- `src/components/assistant/__tests__/responseFormatter.test.ts` — Jest unit tests for response formatting, empty/missing data, overview formatting, and error handling.

---

## 2. Existing Files Changed

**Backend:** **0 existing files changed** (strictly additive).  
**Frontend:** **1 existing file changed** (minimal lazy mount only):
- `V1/source/limas-webui-ng-pdmaint-2507/src/components/layout/AppLayout.tsx` — added lazy import and `<Suspense fallback={null}><AssistantWidget /></Suspense>` inside `<SidebarProvider>`.

No existing routes, authentication providers, API client interceptors, stores, pages, dialogs, `package.json`, or existing test files were modified.

---

## 3. Endpoint Contract

- **Method & Path:** `GET /limas/api/assistant/summary`
- **Authorization:** `@PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")` (unauthenticated → `401`, other roles → `403`)
- **Transaction Mode:** `@Transactional(readOnly = true)`
- **Mutating Methods (`POST`, `PUT`, `DELETE`, `PATCH`):** Not mapped (`405 Method Not Allowed`)
- **Response Fields (scalar aggregates only; no PII, no nested objects):**

```json
{
  "totalSystemUsers": 12,
  "enabledSystemUsers": 10,
  "disabledSystemUsers": 2,
  "totalUserGroups": 5,
  "totalProfiles": 4,
  "totalFloatingLicenses": 25,
  "totalStandardLicenses": 40,
  "generatedAt": "2026-12-28T10:00:00Z"
}
```

Fields not permitted for the caller's role are returned as `null` (omitted when serialized if configured, or `null`).

---

## 4. Supported Questions (Approved Intents)

| Intent ID | Sample Question | Example Aliases | Role Visibility (UX) |
| :--- | :--- | :--- | :--- |
| `SYSTEM_USERS_COUNT` | How many system users? | `count system users`, `show total system users`, `total system users`, `system user count` | `admin` |
| `DISABLED_SYSTEM_USERS_COUNT` | How many disabled system users? | `count disabled system users`, `disabled users`, `inactive system users` | `admin` |
| `USER_GROUPS_COUNT` | How many user groups? | `count user groups`, `total user groups`, `how many groups` | `admin`, `superuser` |
| `PROFILES_COUNT` | How many profiles? | `count profiles`, `total profiles`, `product profiles` | `admin`, `superuser` |
| `FLOATING_LICENSES_COUNT` | How many floating licenses? | `count floating licenses`, `total floating licenses`, `floating license count` | `superuser` |
| `STANDARD_LICENSES_COUNT` | How many standard licenses? | `count standard licenses`, `total standard licenses`, `standard license count` | `superuser` |
| `SUMMARY_OVERVIEW` | Show summary | `summary`, `overview`, `show all counts`, `limas summary` | `admin`, `superuser` |

Unsupported prompts (including SQL-like strings, CRUD/mutation phrases, or PII requests) are rejected locally with clickable suggested questions and never call the backend.

---

## 5. Role Behavior

- **No `SUPER_USER_ADMIN_USER` role was invented.** Source inspection confirmed LIMAS uses two roles (`ROLE_ADMIN` and `ROLE_SUPERUSER`, DB `ADMIN_USER` and `SUPER_USER`).
- **Dual-role users (`ROLE_ADMIN` + `ROLE_SUPERUSER`):** Receive global cross-account totals across all 7 metric fields (mirroring `AccountScopeController`).
- **`ROLE_ADMIN` only:** Receives `totalSystemUsers`, `enabledSystemUsers`, `disabledSystemUsers`, plus scoped enabled `totalUserGroups` and `totalProfiles`. License counts are `null`.
- **`ROLE_SUPERUSER` only:** Receives scoped enabled `totalUserGroups`, scoped `totalProfiles`, scoped `totalFloatingLicenses`, and scoped `totalStandardLicenses`. System-user counts are `null`.
- **Single-role caller missing `email` claim:** Scoped counts safely return `0` (no cross-account leakage).
- **Frontend role gating is UX-only;** backend `@PreAuthorize` remains the authoritative enforcement layer.

---

## 6. Security Behavior

- Reuses the existing `apiClient` (`src/services/api/apiConfig.ts`) so the active AWS Cognito / OIDC session and `Bearer` / `DPoP` / `PoP` headers are attached automatically.
- Never reads, logs, persists, or transmits raw tokens or cookies.
- Never calls any external AI service or sends LIMAS data outside the authenticated backend.
- Chat history lives strictly in React component memory (`useState`) and is **never** written to `localStorage` or `sessionStorage`.
- No `dangerouslySetInnerHTML` — all assistant output renders as plain React text nodes.
- No text-to-SQL and no arbitrary endpoint execution.
- Backend executes read-only JPQL `COUNT` queries only — no entities containing emails, passwords, tokens, or customer records are loaded or returned.

---

## 7. Error Behavior

| Condition | User-Facing Message |
| :--- | :--- |
| `401 Unauthorized` | "Your session has expired or is unauthorized. Please sign in again." |
| `403 Forbidden` | "You do not have permission to view this metric." |
| Request timeout (`10_000` ms / `ECONNABORTED`) | "The request timed out. Please try again in a moment." |
| `5xx` Server error | "The LIMAS server encountered an error while fetching metrics. Please try again later." |
| Empty / null metric | "This metric is not available for your current role or scope." |
| Network / unknown error | "Unable to retrieve summary data right now. Please check your connection and try again." |

---

## 8. Test Commands and Results

### Frontend
1. **Production build (`npm run build` / `vite build`):**
   - **Result:** **PASS** (`✓ 2297 modules transformed`, `✓ built in 13.38s`, exit `0`).
   - Lazy chunk emitted: `dist/assets/AssistantWidget-HWrA5rIi.js` (`13.71 kB`, gzip `4.48 kB`).
2. **Targeted TypeScript check (`tsc --noEmit` via scratch tsconfig extending `tsconfig.app.json` with `moduleResolution: "bundler"`):**
   - **Result:** **0 errors in all new assistant files and `AppLayout.tsx`.**
   - Only 2 pre-existing errors appeared in untouched files: `src/components/layout/AppHeader.tsx(97,21)` (`__APP_VERSION__`) and `src/lib/authRoles.ts(61,38)` (`KeycloakTokenPayload`).
3. **Full `npx tsc --noEmit -p tsconfig.app.json`:**
   - **Pre-existing repo error:** `tsconfig.app.json(6,15): error TS5110: Option 'module' must be set to 'NodeNext' when option 'moduleResolution' is set to 'NodeNext'.` (left untouched).
4. **Assistant unit tests (`jest` with `ts-jest`, `diagnostics: false`, `@/` alias mapping):**
   - **Result:** **PASS — 2/2 suites, 9/9 tests passed** (`intentMatcher.test.ts`, `responseFormatter.test.ts`).
   - Note: Without `diagnostics: false`, `ts-jest` trips on the pre-existing typo in untouched `src/lib/authRoles.ts:61` (`KeycloakTokenPayload`).
5. **Existing frontend auth unit tests (`src/services/auth/**/*.test.ts`):**
   - `popKeyManager.test.ts`: **PASS**
   - `PopKeyManager.test.ts`: **PASS**
   - `SignedHttpRequest.test.ts`: **Pre-existing FAIL** (imports `./PopKeyManager` from `__tests__/` subfolder instead of `../PopKeyManager`)
   - `DPoPTokenClient.test.ts`: **Pre-existing FAIL** (ESM `export` syntax in `node_modules/dpop/build/index.js` without Jest transform config)
   - *Total existing suites:* 2 passed (5 tests passed), 2 pre-existing config/import failures. None were modified.

### Backend
- **Command attempted:**
  ```powershell
  $env:JAVA_HOME="C:\Program Files\Java\jdk-17"
  mvn.cmd -o -pl limas-service "-Dtest=AssistantControllerTest,AssistantServiceImplTest" test
  ```
- **Result:** **BLOCKED locally by environment constraints (not code errors):**
  1. Private parent POM `com.kpit.diagnostics.build:kpit-parent-pom:pom:2.8.0-SNAPSHOT` is not cached in local `~/.m2/repository` and no private KPIT Maven settings/repo access is available in this offline sandbox.
  2. Only **JDK 17** (`17.0.12`) is installed locally, whereas `limas-parent/pom.xml` specifies `<java.version>21</java.version>`.
- **Action needed in CI / internal dev machine (with JDK 21 + internal Maven mirror):**
  ```bash
  mvn -pl limas-service -Dtest=AssistantControllerTest,AssistantServiceImplTest test
  ```

---

## 9. Known Limitations

1. **Backend compilation & Maven tests could not execute locally** due to missing private `kpit-parent-pom:2.8.0-SNAPSHOT` and JDK 21. Code and tests are complete and follow existing repository conventions, **but CI/internal Maven verification is still required before marking end-to-end complete.**
2. **Pre-existing frontend TypeScript/Jest issues** (`tsconfig.app.json` module mismatch, `authRoles.ts:61` `KeycloakTokenPayload`, `SignedHttpRequest.test.ts` import path, `dpop` ESM transform) were intentionally left untouched.
3. **No React Testing Library / jsdom DOM tests** are configured in `package.json`, so component-level accessibility was verified by code inspection (Radix `Sheet`, `aria-label`, `aria-expanded`, `aria-controls`, `aria-live="polite"`, `role="status"`, Escape close, `onOpenAutoFocus`/`onCloseAutoFocus` focus management) rather than a rendered DOM test harness.
4. **English-only aliases in MVP v1.** German/French aliases can be added to `intentCatalog.ts` later.
5. **Single summary endpoint does not include rate limiting on `/limas/api/`** (existing `RateLimitingFilter` covers `/secure/limas/api/` only); client-side `isSubmitting` guard and `30s` TanStack Query cache mitigate rapid repeats.

---

## 10. Confirmation

No existing CRUD operations, page behavior, authentication providers, API client interceptors, stores, routes, or automation projects were changed during this implementation.


---

## 11. Addendum — Parameterized User-Specific Read-Only Queries

**Added Backend DTOs & Exception (additive only):**
- `limas-service/src/main/java/com/kpit/limas/service/exception/AssistantQueryException.java` — explicit `400`, `404`, `409` status mapping.
- `limas-service/src/main/java/com/kpit/limas/service/dto/AssistantNamedListDto.java` — minimal group/profile name list (capped at `25`).
- `limas-service/src/main/java/com/kpit/limas/service/dto/AssistantUserStatusDto.java` — `displayName`, `enabled`, `status` (`ACTIVE`/`DISABLED`), `role` (no email/password/UUID/contact).
- `limas-service/src/main/java/com/kpit/limas/service/dto/AssistantLicenseListDto.java` — license summaries (`type`, `profileName`, `roleName`, `enabled`, `expirationDate`; no hardware ID, email, or UUID; capped at `25`).
- `limas-service/src/main/java/com/kpit/limas/service/dto/AssistantGroupUsersDto.java` — `groupName`, `totalUsers`, capped minimal `users: [{ displayName, enabled }]` (no email/contact/UUID/hardware ID).

**Added Backend Endpoints (`AssistantController`, all `GET`-only, `@Transactional(readOnly = true)`):**

| Endpoint | `@PreAuthorize` | Scope & Lookup |
| :--- | :--- | :--- |
| `GET /limas/api/assistant/users/{username:.+}/groups` | `hasRole('ADMIN')` | Unique `SystemUser` (`userName`, `email`, or `first.last`). `404` missing, `409` ambiguous, `200` empty list if none. |
| `GET /limas/api/assistant/users/{username:.+}/profiles` | `hasRole('ADMIN')` | Unique `SystemUser`. Returns profile names only. |
| `GET /limas/api/assistant/users/{username:.+}/status` | `hasRole('ADMIN')` | Unique `SystemUser`. Returns `ACTIVE` / `DISABLED` status & role. |
| `GET /limas/api/assistant/users/{username:.+}/licenses` | `hasRole('SUPERUSER')` | Unique end `User` (`email`, `first.last`, or `first last`), scoped to caller's assigned enabled groups unless dual-role (`ROLE_ADMIN` + `ROLE_SUPERUSER`). |
| `GET /limas/api/assistant/users/{username:.+}/license-expiry` | `hasRole('SUPERUSER')` | Same as above; sorted ascending by expiry with `nearestExpirationDate`. |
| `GET /limas/api/assistant/groups/{groupName}/users` | `hasAnyRole('ADMIN', 'SUPERUSER')` | Unique enabled `Group` within caller's account scope. `404` if missing or outside scope. |
| `GET /limas/api/assistant/licenses/expiring?from=YYYY-MM-DD&to=YYYY-MM-DD` | `hasRole('SUPERUSER')` | Validates ISO dates, `from <= to`, max range `366` days (`400` otherwise). Scoped unless dual-role. |

**Added Frontend Parameterized Intents:**
- `USER_GROUP_COUNT`, `USER_GROUP_LIST`, `USER_PROFILE_LIST`, `USER_STATUS`
- `USER_LICENSE_LIST`, `USER_LICENSE_EXPIRY`, `EXPIRING_LICENSE_LIST`
- `GROUP_USER_COUNT`, `GROUP_USER_LIST`

**Verification Results (Extended Build):**
- Frontend `npm run build` (`vite build`): **PASS** (`built in 8.55s`; `AssistantWidget` lazy chunk `22.75 kB`, gzip `6.59 kB`).
- Targeted TypeScript check: **0 errors** in all assistant files and `AppLayout.tsx` (same 2 pre-existing errors in untouched `AppHeader.tsx` and `authRoles.ts`).
- Frontend Jest unit tests (`intentMatcher.test.ts`, `responseFormatter.test.ts`): **PASS — 2/2 suites, 9/9 tests passed**.
- Backend Maven build/tests: Same local environment block noted in Section 8 (private `kpit-parent-pom:2.8.0-SNAPSHOT` not cached offline; JDK 17 vs. POM JDK 21). Run `mvn -pl limas-service -Dtest=AssistantControllerTest,AssistantServiceImplTest test` in CI/internal dev environment with JDK 21.
