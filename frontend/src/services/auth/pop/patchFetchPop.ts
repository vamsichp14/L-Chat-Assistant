import { getOrCreatePopKeyPair } from './PopKeyManager.js';
import { getOidcConfig } from '@/config/authConfig';
import { shouldEnablePoP } from '@/config/authProvider';

const TOKEN_PATH = '/oauth2/v2.0/token';

export async function patchFetchForPop(): Promise<void> {
  const win = window as any;
  if (win.__pop_fetch_patched) return;
  win.__pop_fetch_patched = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo, init?: RequestInit) => {
    try {
      if (!shouldEnablePoP()) return originalFetch(input, init);

      const requestUrl = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      const urlObj = new URL(requestUrl, window.location.href);

      const oidcAuthority = getOidcConfig().authority;
      const requestOrigin = urlObj.origin;
      const authorityOrigin = new URL(oidcAuthority).origin;
      const requestPathname = urlObj.pathname;

      if (requestOrigin === authorityOrigin && requestPathname.endsWith(TOKEN_PATH)) {
        const method = (init?.method || 'GET').toUpperCase();
        if (method !== 'POST') return originalFetch(input, init);

        let bodyText = '';
        if (init?.body) {
          if (typeof init.body === 'string') bodyText = init.body;
          else if (init.body instanceof URLSearchParams) bodyText = init.body.toString();
          else if ((init.body as any).toString) bodyText = (init.body as any).toString();
        }

        try {
          const keyPair = await getOrCreatePopKeyPair();
          const popJwk = encodeURIComponent(JSON.stringify(keyPair.jwk));

          if (!/pop_jwk=/.test(bodyText)) {
            if (bodyText && bodyText.length > 0) bodyText += '&';
            bodyText += `pop_jwk=${popJwk}&pop_alg=ES256`;
          }

          const headers = new Headers(init?.headers || {});
          headers.set('Content-Type', 'application/x-www-form-urlencoded');

          const newInit: RequestInit = { ...(init || {}), body: bodyText, headers };
          return originalFetch(input, newInit);
        } catch (err) {
          console.warn('[PoP] Failed to attach pop_jwk to token request:', err);
        }
      }
    } catch (err) {
      console.warn('[PoP] Error in fetch patcher:', err);
    }

    return originalFetch(input, init);
  };
}

export default patchFetchForPop;
