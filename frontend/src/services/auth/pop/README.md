PoP (Proof-of-Possession) - overview

This folder contains the frontend implementation for Azure PoP (RFC 9449) and utilities used by the application.

Files
- `PopKeyManager.ts` — key generation, JWK export, JWK thumbprint (jkt), IndexedDB persistence.
- `SignedHttpRequest.ts` — Signed HTTP Request (SHR) generation and PoP signature JWT builder.
- `PopTokenClient.ts` — token acquisition helpers for PoP (MSAL + direct token endpoint fallback).
- `PopOidcTokenClient.ts` — token-client wrapper used by react-oidc-context to inject `pop_jwk` during token requests.
- `patchFetchPop.ts` — runtime fetch patcher that injects `pop_jwk` into token endpoint POSTs when PoP is enabled.

PoP vs DPoP (short)
- PoP (Azure AD): tokens are bound via the `cnf` claim (usually `jkt` or `jwk`) plus Signed HTTP Requests (SHR). The server validates the token `cnf` and the request signature.
- DPoP: a different proof mechanism with `DPoP` proofs (DPoP JWT) and different header semantics. It's not identical to Azure PoP.

Guidance
- Keep PoP and DPoP code separate: they look similar but implement different standards and token bindings.
- Runtime flags: control via `window.configuration.APP.POP_ENABLED` and `DPOP_ENABLED` in `public/config.js`.
- Tests: small unit tests validate key generation and SHR formation.

