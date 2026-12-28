import { WebStorageStateStore } from "oidc-client-ts";
import { shouldEnableDPoP } from "./authProvider";

export interface AuthConfig {
  authority: string;
  clientId: string;
  redirectUri: string;
  postLogoutRedirectUri: string;
  scope: string;
  responseType: string;
  enableBasicAuth: boolean;
}

// Load configuration from environment
const win = window as any;
export const getAuthConfig = (): AuthConfig => {
  return {
    authority: win.configuration.OIDC.AUTHORITY,
    clientId: win.configuration.OIDC.CLIENT_ID,
    redirectUri:
      win.configuration.OIDC.REDIRECT_URI ||
      window.location.origin + "/auth/callback",
    postLogoutRedirectUri:
      win.configuration.OIDC.POST_LOGOUT_URI ||
      window.location.origin + "/login",
    scope: win.configuration.OIDC.SCOPE,
    responseType: win.configuration.OIDC.RESPONSE_TYPE,
    enableBasicAuth: false,
  };
};

// Cognito has no end_session_endpoint in its discovery document, so sign-out goes to the hosted-UI /logout URL.
export const getCognitoLogoutUrl = (): string | null => {
  const domain: string | undefined = win.configuration.OIDC.COGNITO_DOMAIN;
  if (!domain) return null;
  const { clientId, postLogoutRedirectUri } = getAuthConfig();
  return (
    `${domain.replace(/\/+$/, "")}/logout` +
    `?client_id=${encodeURIComponent(clientId)}` +
    `&logout_uri=${encodeURIComponent(postLogoutRedirectUri)}`
  );
};

// Cognito's token revocation endpoint (not advertised in its discovery document).
export const getCognitoRevokeUrl = (): string | null => {
  const domain: string | undefined = win.configuration.OIDC.COGNITO_DOMAIN;
  if (!domain) return null;
  return `${domain.replace(/\/+$/, "")}/oauth2/revoke`;
};

// OIDC Client configuration
export const getOidcConfig = () => {
  const config = getAuthConfig();
  
  // Use DPoP only if enabled in config AND supported by the auth provider
  const useDpop = shouldEnableDPoP();

  return {
    authority: config.authority,
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    post_logout_redirect_uri: config.postLogoutRedirectUri,
    response_type: config.responseType,
    scope: config.scope,
    automaticSilentRenew: true,
    silentRequestTimeoutInSeconds: 30,
    // Use session storage for better security and automatic cleanup
    userStore: new WebStorageStateStore({ store: window.sessionStorage }),
    // Enable PKCE for security
    code_challenge_method: "S256",
    // Handle session monitoring
    // Cognito has no check_session_iframe; disabling iframe-based
    // session monitoring also prevents post-login redirect loops.
    monitorSession: false,
    checkSessionIntervalInSeconds: 2,
   	useDpop, 
  };
};
