import { ReactNode, useEffect } from "react";
import {
  AuthProvider as OidcAuthProvider,
  AuthProviderProps,
  useAuth,
} from "react-oidc-context";
import { getOidcConfig } from "@/config/authConfig.js";
import { getProviderConfig } from "@/config/authProvider.js";
import { DPoPTokenClient } from "@/services/auth/dpop/DPoPTokenClient.js";
import patchFetchForDpop from "@/services/auth/dpop/patchFetchDpop.js";
import patchFetchForPop from "@/services/auth/pop/patchFetchPop.js";
import PopOidcTokenClient from "@/services/auth/pop/PopOidcTokenClient.js";
import { shouldEnablePoP } from "@/config/authProvider.js";
import { extractRolesFromToken } from "@/lib/authRoles";
import { useAuthStore } from "@/stores/authStore";
import { resetInactivitySession } from "@/lib/inactivity";

interface CustomAuthProviderProps {
  children: ReactNode;
}

/**
 * Inner component rendered inside OidcAuthProvider so that useAuth() is
 * available. Syncs the Keycloak roles into authStore whenever the OIDC user
 * object changes (initial sign-in, silent renewal, sign-out).
 */
const RoleSynchroniser = ({ children }: { children: ReactNode }) => {
  const auth = useAuth();

  // Flat selectors — stable references, no object allocation on each render.
  const currentRoles = useAuthStore((state) => state.roles);
  const setRoles = useAuthStore((state) => state.setRoles);
  const clearRoles = useAuthStore((state) => state.clearRoles);

  useEffect(() => {
    const accessToken = auth.user?.access_token;

    if (!auth.isAuthenticated || !accessToken) {
      if (currentRoles.length > 0) {
        clearRoles();
      }

      return;
    }

    const nextRoles = extractRolesFromToken(accessToken);

    // Avoid calling setRoles when the role set has not actually changed.
    // extractRolesFromToken already sorts, so index comparison is valid.
    const rolesChanged =
      currentRoles.length !== nextRoles.length ||
      currentRoles.some((role, index) => role !== nextRoles[index]);

    if (rolesChanged) {
      setRoles(nextRoles);
    }
  }, [
    auth.isAuthenticated,
    auth.user?.access_token,
    currentRoles,
    setRoles,
    clearRoles,
  ]);

  return <>{children}</>;
};

export const AuthProvider = ({ children }: CustomAuthProviderProps) => {
  const oidcConfig = getOidcConfig();

  // Patch global fetch early so oidc-client-ts token requests receive DPoP proofs
  useEffect(() => {
    if (oidcConfig.useDpop) {
      const authority = (window as any)?.configuration?.OIDC?.AUTHORITY;
      const providerConfig = getProviderConfig(authority);

      console.log(`[AuthProvider] Using ${providerConfig.name}, DPoP enabled`);

      try {
        patchFetchForDpop();
      } catch (err) {
        console.warn("[DPoP] Failed to patch fetch:", err);
      }
    } else {
      const authority = (window as any)?.configuration?.OIDC?.AUTHORITY;
      const providerConfig = getProviderConfig(authority);
      console.log(
        `[AuthProvider] Using ${providerConfig.name}, DPoP disabled`
      );
    }

    // Patch fetch for PoP so initial authorization_code exchange includes pop_jwk
    try {
      patchFetchForPop();
    } catch (err) {
      console.warn("[PoP] Failed to patch fetch:", err);
    }
  }, [oidcConfig.useDpop]);

  const onSigninCallback = (): void => {
    // A successful interactive sign-in starts a fresh inactivity window
    resetInactivitySession();
    // Clean up the URL after successful sign-in
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  const authProviderConfig: AuthProviderProps = {
    ...oidcConfig,
    onSigninCallback,
    // Choose token client based on PoP/DPoP runtime settings
    tokenClient: (
      shouldEnablePoP() ? new PopOidcTokenClient() : new DPoPTokenClient()
    ) as any,
  };

  return (
    <OidcAuthProvider {...authProviderConfig}>
      <RoleSynchroniser>{children}</RoleSynchroniser>
    </OidcAuthProvider>
  );
};