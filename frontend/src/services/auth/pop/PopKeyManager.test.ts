import { describe, it, expect } from '@jest/globals';
import { calculateJwkThumbprint, generatePopKeyPair } from './PopKeyManager';

describe('PopKeyManager', () => {
  it('should generate a PoP key pair with P-256 curve', async () => {
    const keyPair = await generatePopKeyPair();
    
    expect(keyPair.privateKey).toBeDefined();
    expect(keyPair.publicKey).toBeDefined();
    expect(keyPair.jwk).toBeDefined();
    expect(keyPair.jkt).toBeDefined();
  });

  it('should generate a valid JWK thumbprint (jkt)', async () => {
    const keyPair = await generatePopKeyPair();
    
    // JWK thumbprint should be base64url encoded SHA256
    expect(typeof keyPair.jkt).toBe('string');
    expect(keyPair.jkt.length).toBeGreaterThan(0);
    // Base64url doesn't have + / or = padding
    expect(/^[A-Za-z0-9_-]+$/.test(keyPair.jkt)).toBe(true);
  });

  it('should produce consistent thumbprint for same JWK', async () => {
    const keyPair = await generatePopKeyPair();
    const jkt1 = keyPair.jkt;
    const jkt2 = await calculateJwkThumbprint(keyPair.jwk);
    
    expect(jkt1).toBe(jkt2);
  });

  it('should use EC P-256 curve', async () => {
    const keyPair = await generatePopKeyPair();
    
    expect(keyPair.jwk.kty).toBe('EC');
    expect(keyPair.jwk.crv).toBe('P-256');
  });
});
