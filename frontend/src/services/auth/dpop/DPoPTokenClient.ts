import axios from 'axios';
import { generateDpopProof } from '@/services/api/apiConfig';

/**
 * Custom token client that intercepts token requests and adds DPoP proofs
 * conditionally based on runtime config in window.configuration.APP.DPOP_ENABLED.
 *
 * Works with react-oidc-context / oidc-client-ts when injected via AuthProvider.
 */
export class DPoPTokenClient {
  constructor() {
    console.log('[DPoP] DPoPTokenClient constructed');
  }

  /**
   * Read DPoP settings at runtime from window.configuration.
   * This ensures flipping the flag in config.js takes effect without rebuilds.
   */
  private getRuntimeCfg(): { enabled: boolean; headerName: string } {
    const win = (typeof window !== 'undefined' ? window : {}) as any;
    const enabled = !!win?.configuration?.APP?.DPOP_ENABLED;
    const headerName = win?.configuration?.APP?.DPOP_HEADER_NAME ?? 'DPoP';
    return { enabled, headerName };
  }

  /**
   * Build headers for token endpoint calls.
   * Adds DPoP header only if enabled; otherwise returns Content-Type only.
   */
  private async buildHeaders(url: string, method: string): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };

    const cfg = this.getRuntimeCfg();
    console.log('[DPoP] token buildHeaders url=', url, 'method=', method, 'enabled=', cfg.enabled);

    if (!cfg.enabled) {
      console.log('[DPoP] disabled → sending token request without DPoP header');
      return headers;
    }

    try {
      const dpopProofJwt = await generateDpopProof(url, method, /* accessToken */ undefined);
      headers[cfg.headerName] = dpopProofJwt;
      console.log('[DPoP] enabled → DPoP header attached');
    } catch (e) {
      console.error('[DPoP] Failed to generate DPoP proof:', e);
    }

    return headers;
  }

  /**
   * Exchange authorization code for tokens.
   * Called by oidc-client-ts via react-oidc-context.
   */
  public async exchangeCode(args: { url: string; body?: Record<string, string> }): Promise<any> {
    const tokenEndpoint = args.url;
    const method = 'POST';
    console.log('[DPoP] Exchanging authorization code with token endpoint:', tokenEndpoint);

    const headers = await this.buildHeaders(tokenEndpoint, method);

    const body = new URLSearchParams();
    if (args.body && typeof args.body === 'object') {
      for (const [key, value] of Object.entries(args.body)) {
        body.set(key, value as string);
      }
    }

    const response = await axios({
      method,
      url: tokenEndpoint,
      headers,
      data: body,
      transformRequest: [(data) => data],
    });

    console.log('[DPoP] Token exchange successful');
    return response.data;
  }

  /**
   * Refresh tokens.
   */
  public async refreshToken(args: { url: string; body?: Record<string, string> }): Promise<any> {
    const tokenEndpoint = args.url;
    const method = 'POST';
    console.log('[DPoP] Refreshing tokens with endpoint:', tokenEndpoint);

    const headers = await this.buildHeaders(tokenEndpoint, method);

    const body = new URLSearchParams();
    if (args.body && typeof args.body === 'object') {
      for (const [key, value] of Object.entries(args.body)) {
        body.set(key, value as string);
      }
    }

    const response = await axios({
      method,
      url: tokenEndpoint,
      headers,
      data: body,
      transformRequest: [(data) => data],
    });

    console.log('[DPoP] Token refresh successful');
    return response.data;
  }

  /**
   * Revoke tokens.
   */
  public async revokeToken(args: { url: string; body?: Record<string, string> }): Promise<void> {
    const tokenEndpoint = args.url;
    const method = 'POST';
    console.log('[DPoP] Revoking tokens with endpoint:', tokenEndpoint);

    const headers = await this.buildHeaders(tokenEndpoint, method);

    const body = new URLSearchParams();
    if (args.body && typeof args.body === 'object') {
      for (const [key, value] of Object.entries(args.body)) {
        body.set(key, value as string);
      }
    }

    await axios({
      method,
      url: tokenEndpoint,
      headers,
      data: body,
      transformRequest: [(data) => data],
    });

    console.log('[DPoP] Token revocation successful');
  }
}

export default DPoPTokenClient;
