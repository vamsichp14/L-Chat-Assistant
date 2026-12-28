import { generateDpopProof } from '@/services/api/apiConfig';
import { getOidcConfig } from '@/config/authConfig';
import { shouldEnableDPoP, detectAuthProvider } from '@/config/authProvider';

const TOKEN_PATHS = ['/protocol/openid-connect/token', '/oauth2/v2.0/token'];

export function patchFetchForDpop(): void {
  const win = window as any;
  if (win.__dpop_fetch_patched) return;
  win.__dpop_fetch_patched = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo, init?: RequestInit) => {
    try {
      if (!shouldEnableDPoP()) {
        return originalFetch(input, init);
      }

      const requestUrl = typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
      const urlObj = new URL(requestUrl, window.location.href);

      const oidcAuthority = getOidcConfig().authority;
      const requestOrigin = urlObj.origin;
      const authorityOrigin = new URL(oidcAuthority).origin;
      const requestPathname = urlObj.pathname;

      if (
        requestOrigin === authorityOrigin &&
        TOKEN_PATHS.some(path => requestPathname.includes(path))
      ) {
        const method = (init?.method || 'GET').toUpperCase();

        const dpopProof = await generateDpopProof(urlObj.href, method, undefined);

        const headers = new Headers(init?.headers || (typeof input === 'object' && input instanceof Request ? input.headers : undefined));
        headers.set('DPoP', dpopProof);

        const newInit: RequestInit = {
          ...(init || {}),
          headers,
        };

        console.debug('[DPoP] Patched fetch for token endpoint:', urlObj.href);

        return originalFetch(input, newInit);
      }
    } catch (err) {
      console.warn('[DPoP] Error generating proof, proceeding without DPoP:', err);
    }

    return originalFetch(input, init);
  };
}

export default patchFetchForDpop;
