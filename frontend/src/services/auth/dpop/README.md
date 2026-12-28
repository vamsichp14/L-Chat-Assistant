# DPoP (Demonstration of Proof-of-Possession) - Overview

This folder contains the frontend implementation for DPoP (RFC 9449 variant for Keycloak).

## Files

- `DPoPTokenClient.ts` — Custom token client for react-oidc-context that injects DPoP proofs during token exchange/refresh.
- `patchFetchDpop.ts` — Runtime fetch patcher that generates DPoP proofs and attaches them to token endpoint calls.

## DPoP vs PoP

- **DPoP (Keycloak)**: Uses `DPoP` header with a JWT proof. Proof includes `htu` (URI), `htm` (method), `ath` (access token hash), `iat` (timestamp), and `jti` (JWT ID).
- **PoP (Azure AD)**: Different mechanism using `cnf` claim in token + Signed HTTP Requests (SHR). Not the same as DPoP despite similarities.

## Guidance

- Keep DPoP and PoP code separate — they implement different standards.
- Runtime flag: control via `window.configuration.APP.DPOP_ENABLED` in `public/config.js`.
- DPoP proofs are generated per-request via the `dpop` library exported from `apiConfig.ts`.
- DPoP is NOT supported by Azure AD; it's for Keycloak only.
