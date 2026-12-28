import { PopKeyPair, signWithPopKey } from './PopKeyManager.js';

function toBase64Url(data: Uint8Array | ArrayBuffer): string {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

export interface SignedHttpRequestParams {
  method: string;
  uri: string;
  timestamp?: number;
  nonce?: string;
  body?: string | Uint8Array;
}

export interface SignedHttpRequest {
  ts: number;
  m: string;
  u: string;
  jti?: string;
  nonce?: string;
  b?: string;
}

async function hashRequestBody(body: string | Uint8Array): Promise<string> {
  let data: ArrayBuffer;
  if (typeof body === 'string') data = new TextEncoder().encode(body).buffer as ArrayBuffer;
  else data = body.buffer as ArrayBuffer;
  const hash = await crypto.subtle.digest('SHA-256', data);
  return toBase64Url(new Uint8Array(hash));
}

export async function generateSignedHttpRequest(params: SignedHttpRequestParams): Promise<SignedHttpRequest> {
  const request: SignedHttpRequest = {
    ts: params.timestamp || Math.floor(Date.now() / 1000),
    m: params.method.toUpperCase(),
    u: params.uri,
    jti: crypto.randomUUID(),
  };
  if (params.nonce) request.nonce = params.nonce;
  if (params.body) request.b = await hashRequestBody(params.body);
  return request;
}

export async function signHttpRequest(keyPair: PopKeyPair, request: SignedHttpRequest): Promise<string> {
  const requestJson = JSON.stringify(request);
  const requestData = new TextEncoder().encode(requestJson);
  const signature = await signWithPopKey(keyPair, requestData);
  return signature;
}

export async function createPopSignatureClaim(keyPair: PopKeyPair, params: SignedHttpRequestParams): Promise<string> {
  const shr = await generateSignedHttpRequest(params);
  const header = { alg: 'ES256', typ: 'pop+jwt', jwk: keyPair.jwk };
  const payload = { ...shr, jkt: keyPair.jkt };
  const headerEncoded = toBase64Url(new TextEncoder().encode(JSON.stringify(header)));
  const payloadEncoded = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signingInput = `${headerEncoded}.${payloadEncoded}`;
  const signingData = new TextEncoder().encode(signingInput);
  const signatureBytes = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, keyPair.privateKey, signingData);
  const signatureEncoded = toBase64Url(new Uint8Array(signatureBytes));
  return `${headerEncoded}.${payloadEncoded}.${signatureEncoded}`;
}

export function extractRequestDetails(url: string, method: string, data?: any): SignedHttpRequestParams {
  let bodyContent: string | undefined;
  if (data) {
    if (typeof data === 'string') bodyContent = data;
    else if (data instanceof Uint8Array) bodyContent = data as unknown as string;
    else if (typeof data === 'object') bodyContent = JSON.stringify(data);
  }
  return { method, uri: url, body: bodyContent };
}

export function formatPopAuthorizationHeader(token: string, signature?: string): string {
  return `Bearer ${token}`;
}

export async function createPopTokenWithBinding(baseToken: string, keyPair: PopKeyPair, method: string, uri: string): Promise<{ token: string; sig: string }> {
  const sig = await createPopSignatureClaim(keyPair, { method, uri });
  return { token: baseToken, sig };
}
