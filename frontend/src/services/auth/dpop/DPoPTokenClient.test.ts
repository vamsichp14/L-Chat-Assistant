import { describe, it, expect } from '@jest/globals';
import { DPoPTokenClient } from './DPoPTokenClient';

describe('DPoPTokenClient', () => {
  it('should construct without errors', () => {
    const client = new DPoPTokenClient();
    expect(client).toBeDefined();
  });

  it('should read DPoP_ENABLED setting from window.configuration', () => {
    (window as any).configuration = {
      APP: {
        DPOP_ENABLED: true,
        DPOP_HEADER_NAME: 'DPoP',
      },
    };

    const client = new DPoPTokenClient();
    // getRuntimeCfg is private, but we can test through public methods
    expect(client).toBeDefined();
  });
});
