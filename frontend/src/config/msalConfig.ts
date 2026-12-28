import { PublicClientApplication, LogLevel } from "@azure/msal-browser";

/**
 * Get MSAL configuration from window.configuration.OIDC (config.js)
 * Uses the same CLIENT_ID and AUTHORITY as other OIDC flows
 * This allows switching credentials per environment without rebuilding
 */
export function getMsalConfig() {
  const oidcConfig = (window as any).configuration?.OIDC;

  if (!oidcConfig?.CLIENT_ID || !oidcConfig?.AUTHORITY) {
    console.warn(
      "OIDC configuration not found in window.configuration.OIDC. " +
      "Ensure config.js is loaded and contains OIDC.CLIENT_ID and OIDC.AUTHORITY"
    );
  }

  return {
    auth: {
      clientId: oidcConfig?.CLIENT_ID || "limas_backend_api",
      authority: oidcConfig?.AUTHORITY || "https://gts-iam.azurewebsites.net/realms/LIMAS",
      redirectUri: window.location.origin,
    },
    cache: {
      cacheLocation: "sessionStorage" as const,
      storeAuthStateInCookie: false,
    },
    system: {
      loggerOptions: {
        loggerCallback: (level: number, message: string, containsPii: boolean) => {
          // Log MSAL internals for debugging PoP requests
          const levelName =
            level === LogLevel.Error ? "ERROR" :
              level === LogLevel.Warning ? "WARN" :
                level === LogLevel.Info ? "INFO" : "VERBOSE";
          console.debug(`[MSAL:${levelName}] ${message}`, { containsPii });
        },
        piiLoggingEnabled: false,
      },
    },
  };
}

/**
 * MSAL instance for Azure AD authentication
 * Created using configuration from window.configuration.OIDC
 */
export const msalInstance = new PublicClientApplication(getMsalConfig());

