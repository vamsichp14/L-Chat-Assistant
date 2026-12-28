/**
 * Utility to detect and determine authentication provider configuration
 * Supports Azure AD and Keycloak with different token requirements
 */

export type AuthProviderType = 'azureAd' | 'keycloak' | 'unknown';

export interface ProviderConfig {
  type: AuthProviderType;
  supportsDPoP: boolean;
  supportsPoP: boolean;
  name: string;
}

/**
 * Detect the authentication provider based on authority URL
 */
export function detectAuthProvider(authority: string): AuthProviderType {
  const authorityLower = authority.toLowerCase();
  
  // Azure AD detection - uses login.microsoftonline.com or graph.microsoft.com domains
  if (
    authorityLower.includes('login.microsoftonline.com') ||
    authorityLower.includes('graph.microsoft.com') ||
    authorityLower.includes('login.windows.net')
  ) {
    return 'azureAd';
  }
  
  // Keycloak detection - typically has /realms/ in path
  if (authorityLower.includes('/realms/')) {
    return 'keycloak';
  }
  
  return 'unknown';
}

/**
 * Get provider configuration with DPoP and PoP support information
 */
export function getProviderConfig(authority: string): ProviderConfig {
  const providerType = detectAuthProvider(authority);
  
  const configs: Record<AuthProviderType, ProviderConfig> = {
    azureAd: {
      type: 'azureAd',
      supportsDPoP: false, // Azure AD does not support DPoP
      supportsPoP: true, // Azure AD supports PoP tokens (RFC 9449)
      name: 'Azure AD',
    },
    keycloak: {
      type: 'keycloak',
      supportsDPoP: true, // Keycloak supports DPoP
      supportsPoP: false, // Keycloak uses DPoP instead
      name: 'Keycloak',
    },
    unknown: {
      type: 'unknown',
      supportsDPoP: false, // Default to false for unknown providers
      supportsPoP: false,
      name: 'Unknown Provider',
    },
  };
  
  return configs[providerType];
}

/**
 * Determine if DPoP should be enabled based on:
 * 1. Config setting (DPOP_ENABLED)
 * 2. Provider support (DPoP not supported by Azure AD)
 */
export function shouldEnableDPoP(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  
  const win = window as any;
  const configEnabled = !!win?.configuration?.APP?.DPOP_ENABLED;
  
  // If DPoP is not enabled in config, don't use it
  if (!configEnabled) {
    return false;
  }
  
  // Check if the current auth provider supports DPoP
  const authority = win?.configuration?.OIDC?.AUTHORITY;
  if (!authority) {
    console.warn('[AuthProvider] No OIDC authority configured, disabling DPoP');
    return false;
  }
  
  const providerConfig = getProviderConfig(authority);
  
  if (!providerConfig.supportsDPoP) {
    console.warn(
      `[AuthProvider] ${providerConfig.name} does not support DPoP, disabling it`
    );
    return false;
  }
  
  return true;
}

/**
 * Determine if PoP should be enabled based on:
 * 1. Config setting (POP_ENABLED)
 * 2. Provider support (PoP only supported by Azure AD)
 */
export function shouldEnablePoP(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  
  const win = window as any;
  const configEnabled = !!win?.configuration?.APP?.POP_ENABLED;
  
  // If PoP is not enabled in config, don't use it
  if (!configEnabled) {
    return false;
  }
  
  // Check if the current auth provider supports PoP
  const authority = win?.configuration?.OIDC?.AUTHORITY;
  if (!authority) {
    console.warn('[AuthProvider] No OIDC authority configured, disabling PoP');
    return false;
  }
  
  const providerConfig = getProviderConfig(authority);
  
  if (!providerConfig.supportsPoP) {
    console.warn(
      `[AuthProvider] ${providerConfig.name} does not support PoP, disabling it`
    );
    return false;
  }
  
  return true;
}
