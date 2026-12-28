import { describe, it, expect } from '@jest/globals';
import { generatePopKeyPair, signWithPopKey } from './PopKeyManager';
import { generateSignedHttpRequest, createPopSignatureClaim } from './SignedHttpRequest';

describe('SignedHttpRequest', () => {
  it('should generate a signed HTTP request with ts, m, u, jti', async () => {
    const shr = await generateSignedHttpRequest({
      method: 'POST',
      uri: 'https://api.example.com/users',
    });

    expect(shr.ts).toBeDefined();
    expect(typeof shr.ts).toBe('number');
    expect(shr.m).toBe('POST');
    expect(shr.u).toBe('https://api.example.com/users');
    expect(shr.jti).toBeDefined();
  });

  it('should normalize HTTP method to uppercase', async () => {
    const shr = await generateSignedHttpRequest({
      method: 'get',
      uri: 'https://api.example.com/users',
    });

    expect(shr.m).toBe('GET');
  });

  it('should create a PoP signature claim JWT with header.payload.signature format', async () => {
    const keyPair = await generatePopKeyPair();
    const jwt = await createPopSignatureClaim(keyPair, {
      method: 'POST',
      uri: 'https://api.example.com/users',
    });

    const parts = jwt.split('.');
    expect(parts.length).toBe(3);
    expect(parts[0].length).toBeGreaterThan(0); // header
    expect(parts[1].length).toBeGreaterThan(0); // payload
    expect(parts[2].length).toBeGreaterThan(0); // signature
  });

  it('should include jkt (key thumbprint) in signature payload', async () => {
    const keyPair = await generatePopKeyPair();
    const jwt = await createPopSignatureClaim(keyPair, {
      method: 'POST',
      uri: 'https://api.example.com/users',
    });

    const payloadPart = jwt.split('.')[1];
    const payload = JSON.parse(
      Buffer.from(payloadPart.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString()
    );

    expect(payload.jkt).toBe(keyPair.jkt);
  });
});
