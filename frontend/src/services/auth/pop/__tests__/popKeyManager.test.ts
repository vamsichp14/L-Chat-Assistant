import { getOrCreatePopKeyPair, calculateJwkThumbprint } from '../PopKeyManager';

describe('PopKeyManager', () => {
  test('generate key pair and compute jkt', async () => {
    if (!(global as any).crypto || !(global as any).crypto.subtle) {
      console.warn('Web Crypto API not available in test environment — skipping PoP key tests');
      return;
    }

    const kp = await getOrCreatePopKeyPair();
    expect(kp).toBeDefined();
    expect(kp.jwk).toBeDefined();
    expect(kp.jkt).toBeDefined();

    const thumb = await calculateJwkThumbprint(kp.jwk);
    expect(typeof thumb).toBe('string');
    expect(thumb.length).toBeGreaterThan(0);
  }, 20000);
});
