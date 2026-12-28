# LIMAS 3.0 Floating In-Application Assistant — Read-Only Analysis Report

**Analysis Date:** 2026-12-28  
**Mode:** Strictly Read-Only (no project files, configs, dependencies, databases, APIs, or tests modified)  
**Sources Inspected (extracted to isolated scratch copy only):**
- Frontend: `E:\MySpace\KPIT\LIMAS-ChatBot\limas-webui-ng-pdmaint-2507.zip` (`limas-webui-ng` v`1.3.0-SNAPSHOT`)
- Backend: `E:\MySpace\KPIT\LIMAS-ChatBot\LIMAS-New-Backend.zip` (`limas-parent` v`2.13.15.8`)
- Database dump (role table verification only): `E:\MySpace\KPIT\LIMAS-ChatBot\limas_dev.sql`
- Workspace folder: `E:\MySpace\KPIT\LIMAS-ChatBot\V1` (empty directory at time of inspection)

---

## 1. Executive Summary

Both the **LIMAS 3.0 React frontend** (`limas-webui-ng`) and the **Spring Boot Java 21 backend** (`limas-date-issues`) are present locally inside zip archives at `E:\MySpace\KPIT\LIMAS-ChatBot`. **No modern UI automation framework or standalone backend API automation framework** was found in the inspected archives (only legacy AngularJS Protractor/unit tests inside `limas-web/tests/` and 4 Jest auth-unit test files in `limas-webui-ng`).

Key takeaways for planning a floating LIMAS 3.0 in-application assistant:

1. **Zero-LLM MVP is fully feasible.** The first version of the assistant can work completely without an AI API key by using a deterministic intent/alias matcher (e.g., mapping `"How many system users?"`, `"Count system users"`, `"Show total system users"` to approved read-only intents).
2. **Ideal frontend integration point already exists.** `src/components/layout/AppLayout.tsx` wraps every authenticated route (and **not** `/login` or `/auth/callback`), sits inside `AuthProvider`, `ProtectedRoute`, `TooltipProvider`, and `QueryClientProvider`, and renders a clean shell (`AppSidebar`, `AppHeader`, `<main>`, `AppFooter`).
3. **Existing authenticated session can be reused cleanly without storing credentials or tokens.** All requests sent through the shared `apiClient` (`src/services/api/apiConfig.ts`) automatically attach the live OIDC `id_token` from `sessionStorage` via Axios request interceptor (with Bearer, DPoP, or PoP modes).
4. **No dedicated count/summary endpoints exist for most requested metrics.** Today, the backend exposes full-list endpoints (`/sysusers`, `/usergroups`, `/profiles`, `/slconfig`) and Spring `Page` endpoints (`/users/f`, `/report/*`, `/license/*`, `/flicense/*`, `/flconfig/*`). Fetching full lists into the browser just to count them has security and performance drawbacks (especially for `ADMIN`-only `/sysusers` and PII in `/users`).
5. **Critical RBAC finding:** The exact role string **`SUPER_USER_ADMIN_USER` does not exist** anywhere in the inspected frontend, backend Java code, SQL scripts, or `limas_dev.sql` dump. Actual backend DB roles in `system_user_role` are `ADMIN_USER` and `SUPER_USER`, while JWT/Spring Security authorities are `ROLE_ADMIN` and `ROLE_SUPERUSER`. Combined full-access users in `AccountScopeController` hold **both** `ROLE_ADMIN` and `ROLE_SUPERUSER` simultaneously.

---

## 2. Frontend Architecture Findings

### Confirmed Findings
- **Project:** `limas-webui-ng` v`1.3.0-SNAPSHOT` (React `18.3.1`, TypeScript `5.8.3`, Vite `5.4.19` with `@vitejs/plugin-react-swc`).
- **Routing:** `react-router-dom` `6.30.1` (`BrowserRouter`, lazy-loaded page routes in `src/App.tsx`).
- **Server State / Caching:** `@tanstack/react-query` `5.86.0` configured in `src/main.tsx` (`refetchOnWindowFocus: false`, `retry: 1`).
- **Client State:** `zustand` `5.0.8` in `src/stores/`:
  - `authStore.ts` (persisted as `auth-storage`: `user`, `isAuthenticated`, `roles`)
  - `themeStore.ts` (toggles `.dark` class on `document.documentElement`)
  - `dataStore.ts`, `configStore.ts`
- **HTTP Client:** `axios` `1.12.2` centralized in `src/services/api/apiConfig.ts`.
- **UI & Styling:** Tailwind CSS `3.4.17` + CSS variables (`src/index.css`) + shadcn/ui (`components.json`, `style: "default"`, `baseColor: "slate"`, `cssVariables: true`) built on Radix UI primitives and `lucide-react` icons.
- **Internationalization:** `i18next` + `react-i18next` (`src/i18n/index.ts`, locales: `en.json`, `de.json`, `fr.json`).
- **Runtime Config:** Loaded at runtime from `/config.js` (`window.configuration`, rendered from `config.js.template` at container start; `Cache-Control: no-store` in `nginx.conf`).
- **Build/Deploy:** Docker + Nginx serving SPA on port `8080`, Vite dev server on port `8000`.
- **Path Aliases:** `@/*` → `./src/*`.

### Application Structure (`src/`)
| Directory | Purpose |
| :--- | :--- |
| `src/components/auth/` | `AuthProvider.tsx`, `ProtectedRoute.tsx`, `RoleProtectedRoute.tsx`, `InactivityMonitor.tsx` |
| `src/components/layout/` | `AppLayout.tsx`, `AppHeader.tsx`, `AppSidebar.tsx`, `AppFooter.tsx` |
| `src/components/ui/` | shadcn/ui primitives (`button`, `card`, `command`, `dialog`, `drawer`, `popover`, `scroll-area`, `sheet`, `sidebar`, `sonner`, `toast`, `tooltip`, etc.) |
| `src/components/common/` | `DataTable.tsx`, `FeatureAccessMatrix.tsx`, `LoadingSkeleton.tsx`, `LoadingSpinner.tsx`, `Slider.tsx` |
| `src/components/dialogs/` | Domain CRUD dialogs |
| `src/config/` | `authConfig.ts`, `authProvider.ts`, `dpopConfig.ts`, `msalConfig.ts` |
| `src/hooks/` | TanStack Query hooks for API resources (`useSystemUsers`, `useUsers`, `useGroups`, `useProfiles`, `useReports`, `useAccountScope*`, `useApprovalScope`, etc.) |
| `src/lib/` | `authRoles.ts`, `portalAccess.ts`, `inactivity.ts`, `utils.ts` |
| `src/models/` | `apimodel.ts`, `usermodel.ts` |
| `src/pages/` | Lazy-loaded page views (`SystemUserDashboard`, `UsersAndLicenses`, `Reports`, `FloatingLicenseConfigurations`, `StandardLicenseConfigurations`, `Features`, `ProfilesCardView`, `Groups`, `SystemUsers`, `ServerLicensing`, `ServerLicenseImport`, `Settings`, `Login`, `OAuthCallback`, `Dashboard`, `NotFound`) |
| `src/services/api/` | Shared `apiClient` (`apiConfig.ts`), Jackson identity helpers (`resolveJacksonIdentity.ts`, `serializeJacksonIdentity.ts`), and domain API modules |
| `src/services/auth/` | DPoP and PoP token/key helpers |

### Existing Reusable UI & Accessibility Components
Search across `src/` found **no existing chat, assistant, chatbot, floating action button (FAB), help/support widget, or bell notification component**. However, several mature shadcn/ui & Radix primitives are already installed and should be reused:
- **`Sheet` (`src/components/ui/sheet.tsx`)** or **`Drawer` (`src/components/ui/drawer.tsx`)** — best fit for a slide-over / bottom assistant panel with built-in focus trapping, Escape handling, and ARIA dialog semantics (`z-50`).
- **`Popover` (`src/components/ui/popover.tsx`)** — suitable for a compact floating chat card (`z-50`).
- **`Command` / `CommandDialog` (`src/components/ui/command.tsx`)** — wraps `cmdk` `1.1.1`; ideal for quick-search / suggested intent chips and keyboard navigation.
- **`ScrollArea` (`src/components/ui/scroll-area.tsx`)** — scrollable message transcript.
- **`Tooltip` (`src/components/ui/tooltip.tsx`)** — accessible tooltip on the floating launcher button (`TooltipProvider` is already mounted globally in `App.tsx`).
- **`Button`, `Input`, `Badge`, `Card`, `Skeleton`** — consistent design tokens and dark/light theme support.
- **`Toast` / `Sonner`** (`toast.tsx` at `z-[100]`, `sonner.tsx`) — already mounted globally; avoid overlapping them with a bottom-right launcher button.

### Z-Index Convention
- Header dropdowns, dialogs, sheets, drawers, popovers, tooltips: `z-50`.
- Toast notifications: `z-[100]`.
- Recommended launcher button z-index: `z-40` (above page content, below modals/dropdowns/toasts); open panel: `z-50`.

---

## 3. Backend Architecture Findings

### Confirmed Findings
- **Source Presence:** **Available locally** inside `LIMAS-New-Backend.zip` (`LIMAS-New-Backend/limas-date-issues/`).
- **Stack:** Java `21`, Spring Boot multi-module Maven project (`limas-parent` v`2.13.15.8`):
  - `limas-dao` — JPA entities & Spring Data repositories
  - `limas-service` — 29 REST controllers, service interfaces & implementations, DTOs, specifications, ArchUnit tests
  - `limas-service-shared` — shared service models/utilities
  - `limas-server` — Spring Boot entrypoint (`LimasServerApplication`), `SecurityConfig`, `Jwtfilter`, `RateLimitingFilter`, `SimpleCorsFilter`, `CspConfig`, `OpenApiConfig`, Redis/Elasticsearch cache config, `application.properties`
  - `limas-web` — legacy AngularJS frontend + Protractor E2E & Karma unit tests (separate from `limas-webui-ng`)
- **Backend-for-Frontend (BFF):** **No dedicated BFF layer exists.** `limas-webui-ng` calls the Spring Boot REST API directly at `window.configuration.APP.API.BASE_URL` (local dev value: `http://localhost:8083/limas/api`).
- **API Docs:** SpringDoc OpenAPI (`springdoc.api-docs.path=/v3/api-docs`, `springdoc.swagger-ui.path=/swagger-ui.html`).
- **Security Filter Chains (`SecurityConfig.java`):**
  1. `/basic/**` — HTTP Basic (stateless)
  2. `/secure/limas/api/**` — custom `Jwtfilter` + `RateLimitingFilter` (for client/license users, `ROLE_LICENSEUSER`)
  3. `/limas/api/**` — OAuth2 Resource Server JWT (`keycloakJwtDecoder()` using `issuerUri`), CORS enabled, CSRF disabled, stateless sessions. Public exceptions: `OPTIONS`, `POST /limas/api/request`, `GET /limas/api/gdprconfig/*`, `/limas/api/license/token/**`, `/limas/api/password/reset`, `/limas/api/gdprconfig`, health/swagger/actuator, `/api/open-id-providers/**`. Everything else requires authentication and method-level `@PreAuthorize`.
  4. Global fallback — permits health/swagger/actuator/open-id-providers, denies all other paths.
- **Rate Limiting Gap:** `RateLimitingFilter` (`@Value("${limiter.max-requests-per-minute:30}")`) **only applies to `/secure/limas/api/`**, **not** `/limas/api/`. Furthermore, when triggered, it returns HTTP `500` instead of `429 Too Many Requests`.
- **Database Scripts:** MySQL and MSSQL schemas present under `limas-server/src/main/resources/dbscripts/`.
- **Existing Test Artifacts:**
  - Frontend (`limas-webui-ng`): 4 unit test files for auth (`DPoPTokenClient.test.ts`, `PopKeyManager.test.ts`, `popKeyManager.test.ts`, `SignedHttpRequest.test.ts`). No UI component or E2E test suite found in the frontend zip.
  - Backend (`limas-service/src/test/`): Controller tests and `LimasControllerArchUnit.java`.
  - Legacy (`limas-web/tests/`): Protractor E2E specs and unit tests targeting the old AngularJS UI, not LIMAS 3.0 React UI.
  - **Gap:** Separate UI automation and backend API automation repos (if maintained externally) are **not present** in `E:\MySpace\KPIT\LIMAS-ChatBot`.

---

## 4. Authentication Findings

### Confirmed Findings
- **Identity Provider:** Configured in `public/config.js` and `limas-server/src/main/resources/application.properties` for **AWS Cognito** (`auth.provider=cognito`, `auth.roles-claim=cognito:groups`, `auth.email-claim=email`, `auth.principal-claim=email`). The codebase also supports Keycloak and Azure AD (Entra) dynamically via `src/config/authProvider.ts`.
- **Frontend OIDC Library:** `react-oidc-context` `3.3.0` wrapping `oidc-client-ts` `3.3.0`.
- **OAuth Flow:** Authorization Code + **PKCE (`S256`)**, `automaticSilentRenew: true`, `silentRequestTimeoutInSeconds: 30`, `monitorSession: false` (explicitly disabled for Cognito because Cognito lacks `check_session_iframe`).
- **Token Storage:** `WebStorageStateStore({ store: window.sessionStorage })` under key `oidc.user:<authority>:<client_id>`.
- **Current User / Session:**
  - `AuthProvider.tsx` wraps `<OidcAuthProvider>` and `<RoleSynchroniser>` (which extracts normalized lowercase roles from `auth.user.access_token` via `extractRolesFromToken()` and syncs them into `useAuthStore`).
  - `ProtectedRoute.tsx` syncs profile claims (`sub`, `preferred_username`/`email`, `given_name`, `family_name`, `email`, `company`) into `useAuthStore` and triggers `signinSilent()` when unauthenticated (unless an inactivity logout is in progress).
  - `InactivityMonitor.tsx` + `src/lib/inactivity.ts` enforces idle logout (default `30` minutes, overridable via `window.configuration.INACTIVITY_TIMEOUT_MINUTES`) and calls Cognito `/logout` via `getCognitoLogoutUrl()` in `AppHeader.tsx`.
- **How API Requests Are Authenticated (`src/services/api/apiConfig.ts`):**
  - Reads the OIDC user JSON directly from `sessionStorage` inside the Axios request interceptor.
  - **Important detail:** Sends the **`id_token`** (not `access_token`) in `Authorization: Bearer <id_token>` (or `DPoP <id_token>` + DPoP proof header when `DPOP_ENABLED: true`, or `Bearer <id_token>` + `X-PoP-Signature` when `POP_ENABLED: true`).
  - Base URL: `window.configuration.APP.API.BASE_URL`
  - Timeout: `window.configuration.APP.API.TIMEOUT` (`60000` ms in `public/config.js`; system-user mutations override to `180000` ms).
  - Response interceptor: Runs `resolveJacksonIdentity()` on `application/json` responses (with bypass for `/license/[em]/`), preserving the original response if resolution fails.
  - Error handling: Logs `401` to console and rejects the promise; **no automatic retry, token refresh, or redirect-on-401 inside the interceptor** (relies on `oidc-client-ts` silent renewal).
- **Can the assistant reuse the authenticated session without storing credentials or tokens?**
  - **Yes.** By calling `apiClient` from `@/services/api/apiConfig`, the assistant automatically inherits the active session's `Authorization` header, base URL, timeout, Jackson identity handling, and DPoP/PoP proof signing. It must **never** read, copy, persist, log, or display raw tokens or `sessionStorage` OIDC entries.

> [!NOTE]
> **Subtle inconsistency to confirm with the dev team:** `RoleSynchroniser` / `RoleProtectedRoute` decode roles from **`auth.user.access_token`**, while `apiClient` sends **`user.id_token`** to the backend (`SecurityConfig` reads `cognito:groups` from the token it receives). Confirm that both Cognito `access_token` and `id_token` reliably carry `cognito:groups` and `email` claims.

---

## 5. Existing API Inventory (Read-Only Capabilities)

All endpoints below are prefixed by `/limas/api` and confirmed directly from backend controllers and frontend `src/services/api/*.ts`.

| Requested Capability | Existing Endpoint | Controller & `@PreAuthorize` | Frontend Service | Returns Count Directly? | Notes / Gaps |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **System-user count** | None dedicated. Must use `GET /sysusers` | `SystemUserController` — **`ADMIN` only** | `systemUsersApi.getAll()` | **No** (returns `List<SystemUser>`) | Returns `404` when empty; includes full user objects. **Blocked (403) for `SUPERUSER`.** |
| **System-user list** | `GET /sysusers` (all)<br>`GET /sysusers/all` (super users)<br>`GET /sysusers/i/{id}`<br>`GET /sysusers/{username}` | `SystemUserController` — **`ADMIN` only** | `systemUsersApi.getAll()`, `.getByNumericId()`, `.getById()` | No | No pagination, no filter params (`enabled`, `role`). `hashValue` & `password` are `WRITE_ONLY`. |
| **User-group count** | None dedicated. Must use:<br>• `GET /usergroups` (all groups)<br>• `GET /account-scope/usergroups` (account-scoped enabled groups) | `GroupController.findAll` — `ADMIN`, `SUPERUSER`<br>`AccountScopeController` — `ADMIN`, `SUPERUSER` | `groupsApi.getAll()`, `userGroupsApi.getAll()`, `accountScopeApi.getUserGroupsSummary()` | **No** (returns `List`) | `/usergroups` returns full `Group` objects including nested `floatingLicenseConfigs` (very large payloads!). `/account-scope/usergroups` is lightweight & scoped. |
| **Profile count** | None dedicated. Must use:<br>• `GET /profiles/l` (lightweight)<br>• `GET /profiles` (full)<br>• `GET /account-scope/profiles` (account-scoped) | `ProductProfileController` — `GET /profiles` is `ADMIN`, `SUPERUSER`; **`GET /profiles/l` inherits class-level `ADMIN` only!**<br>`AccountScopeController` — `ADMIN`, `SUPERUSER` | `profilesApi.getAll()`, `accountScopeApi.getProfilesSummary()` | **No** (returns `List`) | `/profiles/l` returns `204 No Content` if empty. Confirm whether `SUPERUSER` should use `/account-scope/profiles`. |
| **Disabled users** | **None dedicated** for either disabled *system users* or disabled *end users*.<br>• System users: `GET /sysusers` (client-side filter `enabled === false`)<br>• End users: `GET /users/f?page=&size=&groupids=&...` (`UserFilter`) or `GET /users` (full list) | `SystemUserController` — `ADMIN` only<br>`UserController` — `ADMIN`, `SUPERUSER` | `systemUsersApi.getAll()`, `users.ts` (`/users/f`) | **No** (Spring `Page.totalElements` exists on `/users/f` if `enabled` filter supported — **unverified**) | `UserFilter` fields were not fully inspected for an `enabled` boolean. `GET /users` loads all end users with PII. |
| **Floating-license count** | • `GET /report/allfloatinglicenses?page=0&size=1`<br>• `POST /report/floatinglicenses?page=0&size=1`<br>• `GET /report/all?page=0&size=1` (configs)<br>• `GET /report/alldeleted?page=0&size=1`<br>• `GET /flconfig/e/{date}/{sysUsrId}?page=0&size=1`<br>• `GET /flicense/ex/{date}/{systemUserId}?page=0&size=1` | `ReportsController` — **`SUPERUSER` only**<br>`FloatingLicenseConfigController` — **`SUPERUSER` only**<br>`FloatingLicenseController` — **`SUPERUSER` only** | `reports.ts`, `floatingLicenseConfigs.ts`, `floatingLicenses.ts` | **Yes (indirectly)** via Spring `Page.totalElements` with `size=1` | **Blocked (403) for `ADMIN`-only.** No single unified count endpoint for all roles. |
| **Standard-license count** | • `GET /report/allstandardlicenses?page=0&size=1`<br>• `POST /report/standardlicenses?page=0&size=1`<br>• `GET /report/allstandarddeleted?page=0&size=1`<br>• `GET /slconfig` (configs list)<br>• `GET /license` (full list) | `ReportsController` — **`SUPERUSER` only**<br>`StandardLicenseConfigController` — **`SUPERUSER` only**<br>`LicenseController` — **`SUPERUSER` only** | `reports.ts`, `standardLicenseConfigurations.ts`, `licenses.ts` | **Yes (indirectly)** via `Page.totalElements` with `size=1` on `/report/*` | `GET /slconfig` returns full list (no count). **Blocked (403) for `ADMIN`-only.** |
| **Approval / account scope** | • `GET /approval-scope/current`<br>• `GET /account-scope/usergroups`<br>• `GET /account-scope/profiles` | `ApprovalScopeController` — `ADMIN`, `SUPERUSER`<br>`AccountScopeController` — `ADMIN`, `SUPERUSER` | `approvalScope.ts`, `accountScope.ts` | No | Best existing pattern for safe, role-scoped read-only data. |

> [!IMPORTANT]
> **Jackson Identity Note:** Many legacy endpoints return `@JsonIdentityInfo` object graphs (`@id` references), which can be large and require `resolveJacksonIdentity()`. Prefer lightweight DTO endpoints (`/account-scope/*`, `/report/*` `Page` with `size=1`, or a new dedicated read-only summary endpoint) over full entity lists like `GET /usergroups` or `GET /users`.

---

## 6. Role and Permission Findings

### Confirmed Roles vs. Requested Role Names
| Requested Name | Found in Source? | Actual Representation |
| :--- | :--- | :--- |
| **`SUPER_USER_ADMIN_USER`** | **NO (0 occurrences in frontend, backend, SQL scripts, and `limas_dev.sql`)** | **Not implemented as a single role.** In `AccountScopeController.java`, full cross-account visibility requires **both** `ROLE_ADMIN` **and** `ROLE_SUPERUSER` authorities simultaneously (`isAdmin && isSuperUser`). |
| **`ADMIN`** | **Yes** | DB table `system_user_role`: `ADMIN_USER` (id `1`). JWT/Spring Security: `ROLE_ADMIN` (frontend constant `ROLE_ADMIN = "admin"`). |
| **`SUPER_USER`** | **Yes** | DB table `system_user_role`: `SUPER_USER` (id `2`). JWT/Spring Security: `ROLE_SUPERUSER` (frontend constant `ROLE_SUPERUSER = "superuser"`). |
| *(Other)* `LICENSEUSER` | Yes (backend only) | `SecureController` (`/secure/limas/api/**`) — desktop/client license users, not web portal users. |

### Role-to-Access Matrix (Confirmed)
- **Portal Routes / Sidebar (`src/lib/portalAccess.ts` & `src/App.tsx`):**
  - `ROLE_ADMIN` only: Features & Updates, Profiles, User Groups, System Users, Server Licensing, Server License Import.
  - `ROLE_SUPERUSER` only: System User Dashboard, User Licenses, Reports, Floating License Configurations, Standard License Configurations.
  - *Note:* In `src/App.tsx`, only `/server-licensing` (`ROLE_ADMIN`), `/standard-license-configurations` (`ROLE_SUPERUSER`), and `/system-user-dashboard` (`ROLE_SUPERUSER`) are wrapped in `<RoleProtectedRoute>`; other routes rely on sidebar filtering + backend `@PreAuthorize`.
- **Backend Endpoint Access:**
  - `SystemUserController` (`/sysusers/**`) → `ROLE_ADMIN` only.
  - `ReportsController`, `LicenseController`, `FloatingLicenseController`, `FloatingLicenseConfigController`, `StandardLicenseConfigController`, `LicenseRequestController` → `ROLE_SUPERUSER` only.
  - `GroupController.findAll`, `ProductProfileController.findAll`, `UserController`, `CustomerController.findAll`, `AccountScopeController`, `ApprovalScopeController` → `hasAnyRole('ADMIN', 'SUPERUSER')`.
  - **Consequence for Assistant:** An `ADMIN`-only user **cannot** query floating/standard license reports (`403`), and a `SUPERUSER`-only user **cannot** query system-user counts/lists (`403`). A user holding **both** `ROLE_ADMIN` and `ROLE_SUPERUSER` can access both sets.

---

## 7. Recommended Integration Point

- **Primary mount point:** `src/components/layout/AppLayout.tsx`, rendered as a sibling inside `<ProtectedRoute><SidebarProvider>...</SidebarProvider></ProtectedRoute>`, outside `<main>`.
- **Why this location:**
  - Automatically present on every authenticated portal page.
  - Automatically **absent** on `/login` and `/auth/callback` (unauthenticated pages never load or display the assistant).
  - Has full access to `useAuth()` (`AuthProvider`), `useAuthStore()` (roles/user), `QueryClientProvider`, `TooltipProvider`, `ThemeStore`, and `i18next`.
  - Does **not** alter page scrolling, route definitions, sidebar navigation, header layout, or existing component behavior.
  - Keeps the assistant lazy-loaded (`React.lazy`) so initial bundle size and page startup remain unchanged.
  - Positioned bottom-right (e.g., `fixed bottom-5 right-5 z-40`), leaving space clear from the footer text and avoiding overlap with `toast.tsx` (`z-[100]`, also `sm:bottom-0 sm:right-0` — verify offset or place launcher slightly higher, e.g., `bottom-14 right-5`).

---

## 8. Proposed Assistant Request Flow

### Phase 1 (Zero-LLM, Existing APIs or Read-Only Summary Endpoint)
```text
User opens floating Assistant (Sheet / Popover) inside AppLayout
        │
        ▼
User clicks a suggested chip OR types a question
(e.g., "How many system users?", "Count system users", "Show total system users")
        │
        ▼
Frontend Intent Matcher (allow-listed intents + aliases + role check)
  • Normalizes input (trim, lowercase, strip punctuation)
  • Matches against strict static intent catalog (NO arbitrary queries, NO mutations)
  • Checks user roles (ROLE_ADMIN / ROLE_SUPERUSER) to hide/decline unauthorized intents
        │
        ├──[No match]────────► Friendly fallback + clickable supported prompt chips
        ├──[Not authorized]──► "You don't have permission for this metric" (no API call)
        └──[Matched intent]──► Calls dedicated read-only service wrapper via `apiClient`
                                   │
                                   ▼
                        `apiClient` request interceptor attaches live OIDC token
                                   │
                                   ▼
                        Spring Boot Backend (`/limas/api/...`)
                          • Validates JWT signature & expiry
                          • Enforces `@PreAuthorize` + account scope
                          • Executes read-only query (`@Transactional(readOnly = true)`)
                                   │
                                   ▼
                        Assistant formatter renders safe, PII-minimized summary card
                        (count, timestamp, optional "Open page" deep link)
```

### Backend Integration Options
1. **Option A — Existing endpoints only (fastest MVP, no backend changes):**
   - Works immediately for: system-user count (`GET /sysusers`, `ADMIN`), user-group count (`GET /account-scope/usergroups`, both), profile count (`GET /account-scope/profiles`, both), floating-license & standard-license counts (`GET /report/allfloatinglicenses?page=0&size=1` and `GET /report/allstandardlicenses?page=0&size=1`, `SUPERUSER`).
   - **Trade-offs:** Transfers full lists for `/sysusers` just to count; no server-side count for disabled users; cannot give a single unified metrics endpoint; still subject to heavy payloads.
2. **Option B — New dedicated read-only Assistant Summary endpoint (recommended for production):**
   - e.g., `GET /limas/api/assistant/summary` or `GET /limas/api/assistant/metrics/{intentKey}` (backed by a thin `AssistantController` → `AssistantService` calling existing repositories/services with `COUNT(*)` queries and `@Transactional(readOnly = true)`).
   - Enforces `@PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')")`, checks role & account scope per metric, returns minimal JSON counts only (zero PII, zero nested entity graphs).
   - **Recommended long-term choice**, especially for performance and zero-PII exposure.

---

## 9. Static UI vs. Dynamic Data

| Aspect | Static (Frontend Bundle) | Dynamic (Live Authenticated API) |
| :--- | :--- | :--- |
| Floating button, drawer/popover shell, theme, i18n labels | ✅ Static | — |
| Intent catalog, alias dictionary, suggested prompt chips | ✅ Static (JSON/TS config) | — |
| Help copy, role-denied messages, fallback suggestions | ✅ Static | — |
| User/license/group/profile counts & summaries | — | ✅ Dynamic via `apiClient` |
| Disabled user counts / filtered lists | — | ✅ Dynamic via `apiClient` (or new count endpoint) |
| User's effective roles & available intents | Derived from live JWT/session | — |

---

## 10. Security Design

| Risk | Mitigation |
| :--- | :--- |
| **Cross-role data exposure** | Backend `@PreAuthorize` remains the source of truth; frontend intent filtering is UX-only. Enforce account scoping (matching `AccountScopeController` rules: only `ROLE_ADMIN && ROLE_SUPERUSER` gets global scope). |
| **Direct database access** | Strictly prohibited. All data flows through authenticated Spring Boot REST endpoints (`limas-server` → `limas-service` → `limas-dao`). |
| **Token / credential exposure** | Reuse `apiClient` directly. Never read/copy tokens into React state, logs, URLs, or chat transcripts. Never store tokens in `localStorage`. Never send tokens to third-party AI APIs. |
| **Unrestricted natural-language queries** | Do **not** build text-to-SQL or arbitrary endpoint dispatch. Only allow-listed, statically typed intent IDs can execute. Reject/guide free-form inputs outside the catalog. |
| **Accidental mutation actions** | Assistant API client wrapper permits HTTP **`GET` only** (or read-only `POST` report queries if explicitly allow-listed — never `PUT`/`DELETE`/`PATCH`/create endpoints). |
| **Sensitive user data (PII) in chat** | Return aggregated counts by default. If a list intent is enabled (e.g., system users), show only minimal non-sensitive fields (display name / username / role / enabled status), cap rows (e.g., 10–25), omit emails/contacts/UUIDs/tokens unless explicitly approved, and never persist chat history to `localStorage`. |
| **XSS / injection** | Render assistant messages strictly as React text nodes (no `dangerouslySetInnerHTML`, no raw HTML markdown rendering). |
| **Logout / session bleed** | Keep chat history in memory (React state) only; clearing automatically on reload, logout, or inactivity timeout. |

---

## 11. Performance Design

| Control | Recommendation |
| :--- | :--- |
| **Request timeout** | Use a shorter per-request timeout for assistant queries: **`10,000` ms** (instead of the global `60,000` ms in `public/config.js`). |
| **Result size** | Return scalar counts (`total`, `enabled`, `disabled`) where possible. Cap any list response to **`10–25` items** with a deep link to the full LIMAS page for pagination/export. |
| **Pagination** | Use `page=0&size=1` when deriving counts from existing Spring `Page` endpoints (`/report/*`), avoiding full-table payloads. |
| **Caching** | Use TanStack Query `staleTime: 30_000–60_000` ms per intent + user role/account scope key, so repeated identical questions don't hammer the backend. Never cache across user sessions (clear on logout). |
| **Rate limiting** | Backend `RateLimitingFilter` currently skips `/limas/api/` and returns `500` on limit breach. Recommend: (a) client-side debounce/cooldown (e.g., 500–1000 ms between submissions), and (b) server-side rate limiting on any new `/limas/api/assistant/**` endpoint returning HTTP `429`. |
| **Bundle impact** | Lazy-load the assistant panel component (`React.lazy` + `Suspense`) so users who never open it pay minimal startup cost. |

---

## 12. Risks and Unknowns

1. **`SUPER_USER_ADMIN_USER` ambiguity:** Not present in source or SQL dump. Need confirmation whether this refers to a planned new Cognito group/DB role or simply a user holding both `ROLE_ADMIN` and `ROLE_SUPERUSER`.
2. **Token claim parity:** Frontend checks roles from `access_token`; backend receives `id_token` from `apiClient`. Need confirmation for AWS Cognito production pools that both tokens carry `cognito:groups` and `email`.
3. **External automation repos:** Only legacy AngularJS tests (`limas-web/tests/`) and 4 Jest auth tests were inside the zips. If Playwright/Selenium/RestAssured repos live elsewhere, their selectors/contracts must be checked later to avoid collisions.
4. **Heavy payloads on existing list endpoints:** `GET /usergroups` includes full nested `floatingLicenseConfigs` (comments in `userGroups.ts` note ~835 KB per group update), and `GET /sysusers` / `GET /users` are unpaginated.
5. **Disabled end-user filtering:** Need to verify `UserFilter.java` and `UserSpecification.java` to confirm whether `/users/f` supports filtering by `enabled=false`.
6. **HTTP `404` / `204` semantics for empty results:** `GET /sysusers` returns `404` when empty; `GET /profiles/l` returns `204 No Content` when empty. Client logic must handle these safely as count `0` only when explicitly verified, not mask real errors.
7. **Toast overlap:** Both the global Radix `<Toaster />` (`bottom-0 right-0`) and a bottom-right assistant launcher compete for the same corner.
8. **i18n coverage:** LIMAS 3.0 supports `en`, `de`, `fr`. MVP alias matching should clarify whether English-only is acceptable initially.

---

## 13. Exact Files That Would Need Future Changes

*(Listed for planning only — **none** were created or modified.)*

### Frontend (`limas-webui-ng`) — Minimum Changes
- **Existing file (1 minimal edit):**
  - `src/components/layout/AppLayout.tsx` — mount the lazy-loaded `<AssistantWidget />` inside `<SidebarProvider>`.
- **New files (isolated, non-invasive):**
  - `src/components/assistant/AssistantWidget.tsx` — floating launcher button + `Sheet`/`Popover` panel.
  - `src/components/assistant/intentCatalog.ts` — approved read-only intents, aliases, role gates, and suggested chips.
  - `src/components/assistant/intentMatcher.ts` — deterministic text normalization & alias matching (zero LLM).
  - `src/services/api/assistant.ts` — read-only `GET` wrappers reusing `apiClient` (or calling `/limas/api/assistant/*` in Option B).
  - `src/hooks/useAssistantQuery.ts` — TanStack Query wrapper with `10s` timeout and short `staleTime`.
- **Optional (for i18n):** `src/i18n/locales/en.json` (and `de.json`, `fr.json` later).

### Backend (`limas-date-issues`) — Optional (Only if Choosing Option B)
- `limas-service/src/main/java/com/kpit/limas/service/controller/AssistantController.java` — read-only `GET` endpoints under `/limas/api/assistant/**` with `@PreAuthorize`.
- `limas-service/src/main/java/com/kpit/limas/service/api/IassistantService.java` & `impl/AssistantServiceImpl.java` — role/account-scoped `COUNT(*)` aggregations (`@Transactional(readOnly = true)`).
- `limas-service/src/main/java/com/kpit/limas/service/dto/AssistantMetricDto.java` — minimal count/summary DTO.

### Tests That Would Eventually Be Required (Not Created Now)
- **Frontend unit tests (Jest/ts-jest):**
  - `intentMatcher.test.ts` — alias matching, punctuation/case normalization, unknown prompts, mutation phrase rejection.
  - Role visibility tests — `ADMIN` vs `SUPERUSER` vs dual-role vs empty roles.
  - Response formatter tests — empty results (`404`/`204`), `403`, `401`, timeout, PII minimization.
- **Backend tests (if Option B is built):**
  - Controller `@PreAuthorize` matrix tests (`401`, `403`, `200` for `ADMIN`, `SUPERUSER`, dual-role).
  - Account-scoping tests (single-role users must only see their own scoped counts).
  - ArchUnit compliance (`LimasControllerArchUnit.java`).
- **UI / Accessibility checks:**
  - Keyboard navigation (`Tab`, `Enter`, `Escape`), focus trap/return, `aria-label` on launcher, light/dark theme contrast, toast overlap check.
  - Regression smoke check confirming `/login`, `/auth/callback`, sidebar, header, and existing page selectors are unaffected.

---

## 14. Exact Files That Must Remain Unchanged

- `src/App.tsx` (routes & guards)
- `src/main.tsx` (global QueryClient setup)
- `src/components/auth/*` (`AuthProvider.tsx`, `ProtectedRoute.tsx`, `RoleProtectedRoute.tsx`, `InactivityMonitor.tsx`)
- `src/components/layout/AppHeader.tsx`, `AppSidebar.tsx`, `AppFooter.tsx`
- `src/config/*` (`authConfig.ts`, `authProvider.ts`, `dpopConfig.ts`, `msalConfig.ts`)
- `src/lib/authRoles.ts`, `src/lib/portalAccess.ts`, `src/lib/inactivity.ts`
- `src/services/api/apiConfig.ts` (shared Axios client & interceptors)
- `src/stores/authStore.ts`, `src/stores/themeStore.ts`, `src/stores/dataStore.ts`
- `public/config.js`, `config.js.template`, `nginx.conf`, `Dockerfile`, `Jenkinsfile`, `package.json`, `package-lock.json`
- All existing pages (`src/pages/*`), dialogs (`src/components/dialogs/*`), and hooks (`src/hooks/*`)
- All existing backend controllers, services, repositories, `SecurityConfig.java`, and database schemas/migrations (for Option A; untouched except new additive files for Option B)
- Existing UI and API automation frameworks

---

## 15. Recommended MVP Scope

**MVP v1 (Zero-LLM, Read-Only, No AI API Key):**
1. Floating launcher button (`z-40`, `bottom-14 right-5`) inside `AppLayout.tsx`, hidden on `/login` and `/auth/callback`.
2. Slide-over `Sheet` (or `Popover`) with suggested prompt chips, input box, in-memory transcript, and role-aware intent catalog.
3. Deterministic intent/alias matcher supporting **counts first**:
   - System users total / enabled / disabled (`ROLE_ADMIN`)
   - User groups count (`ROLE_ADMIN` / `ROLE_SUPERUSER`, scoped via `/account-scope/usergroups`)
   - Profiles count (`ROLE_ADMIN` / `ROLE_SUPERUSER`, scoped via `/account-scope/profiles`)
   - Floating licenses count (`ROLE_SUPERUSER`, via `Page.totalElements` or new count endpoint)
   - Standard licenses count (`ROLE_SUPERUSER`, via `Page.totalElements` or new count endpoint)
4. Safe fallback with clickable supported prompts for unmatched queries.
5. Deep-link buttons ("View System Users", "Open Reports") to existing LIMAS pages instead of dumping large lists into chat.
6. English-only aliases for v1, designed so additional locales can be plugged in later.

---

## 16. Questions Requiring LIMAS Development-Team Confirmation

1. **What is `SUPER_USER_ADMIN_USER`?** Is it a planned new Cognito group/DB role, or does it mean a user assigned **both** `ROLE_ADMIN` and `ROLE_SUPERUSER` (matching `AccountScopeController`)?
2. **Backend change approval:** Can we add a lightweight read-only `GET /limas/api/assistant/**` summary endpoint (Option B) so we don't fetch full entity lists like `GET /sysusers` or `GET /usergroups` just to count?
3. **Token claims in AWS Cognito:** Do both `access_token` and `id_token` always contain `cognito:groups` and `email` in all environments (dev/QA/prod)?
4. **Disabled users definition:** Should "disabled users" mean disabled **system users** (`system_user.enabled = false`), disabled **license end users** (`user.enabled = false`), or both?
5. **Account scoping for counts:** For single-role `ADMIN` or `SUPERUSER`, should counts reflect only their assigned groups/profiles (like `/account-scope/*`) or global totals?
6. **Exact definitions of license counts:** For "floating-license counts" and "standard-license counts", should the assistant report active assigned licenses, configured license pools/seats (`numberOfLicenses` / `numberOfOccupiedLicenses`), or expiring/deleted counts?
7. **PII policy:** Should v1 strictly return aggregate counts only, or are limited user list previews permitted (and if so, which fields)?
8. **External automation repos:** Where are the active LIMAS 3.0 UI and API automation frameworks hosted, and do they assert on `AppLayout` DOM structure or fixed bottom-right coordinates?
9. **Rate limiting on `/limas/api/`:** Should `RateLimitingFilter` (or an API gateway / WAF rule) be extended to cover `/limas/api/assistant/**` and return HTTP `429`?
10. **i18n scope:** Is English-only intent matching acceptable for MVP v1, or are German/French aliases required at launch?

---

## Confirmation Statement

“No existing project file, configuration, dependency, database record or application behavior was changed during this analysis.”
