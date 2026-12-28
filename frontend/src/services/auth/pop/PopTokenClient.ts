import { PublicClientApplication, AuthenticationScheme } from '@azure/msal-browser';
import { getOrCreatePopKeyPair, calculateJwkThumbprint, hasPopConfirmation } from './PopKeyManager.js';

function normalizeAuthority(authority: string): string {
  if (!authority) return authority;
  let a = authority.trim();
  while (a.endsWith('/')) a = a.slice(0, -1);
  a = a.replace(/\/oauth2\/v2\.0$/i, '');
  a = a.replace(/\/v2\.0$/i, '');
  return a;
}

async function acquirePopTokenDirectly(tokenEndpoint: string, clientId: string, scope: string, accessToken: string, jwk: JsonWebKey): Promise<string> {
  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange',
    subject_token: accessToken,
    subject_token_type: 'urn:ietf:params:oauth:token-type:access_token',
    resource: scope,
    client_id: clientId,
    pop_jwk: JSON.stringify(jwk),
    pop_alg: 'ES256',
  });

  const response = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!response.ok) throw new Error(`Token endpoint error: ${response.status}`);
  const data = await response.json();
  return data.access_token;
}

export async function acquirePopToken(msalInstance: PublicClientApplication, resourceUrl: string, httpMethod: string, scope: string, existingAccessToken?: string): Promise<string> {
  const keyPair = await getOrCreatePopKeyPair();
  let accessToken = existingAccessToken;

  if (!accessToken) {
    const oidcUser = sessionStorage.getItem((window as any).configuration?.OIDC?.STORAGE_KEY || 'oidc.user');
    if (oidcUser) {
      try { accessToken = JSON.parse(oidcUser).access_token; } catch {}
    }
  }

  if (!accessToken) {
    await msalInstance.initialize();
    const account = msalInstance.getActiveAccount() || msalInstance.getAllAccounts()[0];
    if (!account) throw new Error('No active account');
    const tokenRequest = { account, scopes: [scope] };
    try {
      const result = await msalInstance.acquireTokenSilent(tokenRequest as any);
      accessToken = result.accessToken;
    } catch (e) {}
  }

  if (!accessToken) throw new Error('Could not acquire access token');

  await msalInstance.initialize();
  const account = msalInstance.getActiveAccount() || msalInstance.getAllAccounts()[0];
  if (account) {
    const tokenRequest = {
      account,
      scopes: [scope],
      authScheme: AuthenticationScheme.POP,
      resourceRequestMethod: httpMethod,
      resourceRequestUri: resourceUrl,
      popPublicKey: keyPair.jwk,
    };
    try {
      const result = await msalInstance.acquireTokenSilent(tokenRequest as any);
      if (result.accessToken && hasPopConfirmation(result.accessToken)) return result.accessToken;
    } catch (e) {}
  }

  const rawAuthority = (window as any)?.configuration?.OIDC?.AUTHORITY || '';
  const authority = normalizeAuthority(rawAuthority);
  const tokenEndpoint = `${authority}/oauth2/v2.0/token`;
  const clientId = (window as any)?.configuration?.OIDC?.CLIENT_ID;

  const popToken = await acquirePopTokenDirectly(tokenEndpoint, clientId, scope, accessToken, keyPair.jwk);
  return popToken;
}

export function getTokenPayload(token: string): any {
  try { return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return null; }
}

export function isTokenExpired(token: string, bufferSeconds = 60): boolean {
  const payload = getTokenPayload(token); if (!payload || !payload.exp) return true; return Date.now() > payload.exp * 1000 - bufferSeconds * 1000;
}

export function getTokenExpirationTime(token: string): number | null { const p = getTokenPayload(token); return p?.exp || null; }
