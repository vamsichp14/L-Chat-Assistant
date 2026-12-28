import axios from 'axios';
import { getOrCreatePopKeyPair } from './PopKeyManager.js';
import { shouldEnablePoP } from '@/config/authProvider';

export class PopOidcTokenClient {
  constructor() { console.log('[PoP] PopOidcTokenClient constructed'); }

  private getRuntimeEnabled(): boolean { return shouldEnablePoP(); }

  private async buildBody(origBody?: Record<string, string>) {
    const body = new URLSearchParams();
    if (origBody && typeof origBody === 'object') for (const [k, v] of Object.entries(origBody)) body.set(k, v as string);
    if (!this.getRuntimeEnabled()) return body;
    try {
      const keyPair = await getOrCreatePopKeyPair();
      body.set('pop_jwk', JSON.stringify(keyPair.jwk));
      body.set('pop_alg', 'ES256');
    } catch (e) {
      console.error('[PoP] Failed to attach pop_jwk to token request:', e);
    }
    return body;
  }

  public async exchangeCode(args: { url: string; body?: Record<string, string> }): Promise<any> {
    const tokenEndpoint = args.url; const method = 'POST';
    const body = await this.buildBody(args.body);
    const response = await axios({ method, url: tokenEndpoint, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, data: body, transformRequest: [(data) => data], });
    return response.data;
  }

  public async refreshToken(args: { url: string; body?: Record<string, string> }): Promise<any> {
    const tokenEndpoint = args.url; const method = 'POST';
    const body = await this.buildBody(args.body);
    const response = await axios({ method, url: tokenEndpoint, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, data: body, transformRequest: [(data) => data], });
    return response.data;
  }

  public async revokeToken(args: { url: string; body?: Record<string, string> }): Promise<void> {
    const tokenEndpoint = args.url; const method = 'POST';
    const body = await this.buildBody(args.body);
    await axios({ method, url: tokenEndpoint, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, data: body, transformRequest: [(data) => data], });
  }
}

export default PopOidcTokenClient;
