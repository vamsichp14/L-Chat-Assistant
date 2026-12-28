# LIMAS 3.0 + Floating In-Application Assistant (Option B)

This repository contains the LIMAS 3.0 React frontend, Spring Boot Java 21 backend, and the additive Option-B Floating In-Application Assistant (including parameterized read-only user/group/license queries with zero AI API key).

## Structure

- `frontend/` — LIMAS 3.0 React + TypeScript + Vite frontend (`limas-webui-ng`) with the floating assistant widget mounted in `src/components/layout/AppLayout.tsx`.
- `backend/` — LIMAS Spring Boot multi-module Maven backend (`limas-date-issues`) with additive read-only endpoints under `/limas/api/assistant/**`.
- `limas-assistant-analysis-report.md` — Initial read-only architecture analysis report.
- `limas-assistant-option-b-implementation-report.md` — Implementation, endpoint contract, security, and test report.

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

## Assistant Endpoints (Read-Only `GET` Only)

- `GET /limas/api/assistant/summary`
- `GET /limas/api/assistant/users/{username}/groups`
- `GET /limas/api/assistant/users/{username}/profiles`
- `GET /limas/api/assistant/users/{username}/status`
- `GET /limas/api/assistant/users/{username}/licenses`
- `GET /limas/api/assistant/users/{username}/license-expiry`
- `GET /limas/api/assistant/groups/{groupName}/users`
- `GET /limas/api/assistant/licenses/expiring?from=YYYY-MM-DD&to=YYYY-MM-DD`
