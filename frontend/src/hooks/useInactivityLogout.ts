import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "react-oidc-context";
import {
  getAuthConfig,
  getCognitoLogoutUrl,
  getCognitoRevokeUrl,
} from "@/config/authConfig";
import { useAuthStore } from "@/stores/authStore";
import {
  ACTIVITY_WRITE_THROTTLE_MS,
  INACTIVITY_CHECK_INTERVAL_MS,
  INACTIVITY_TIMEOUT_MS,
  LOGOUT_SIGNAL_STORAGE_KEY,
  REVOKE_TIMEOUT_MS,
  clearLastActivity,
  readLastActivity,
  setLogoutInProgress,
  signalLogoutToOtherTabs,
  writeLastActivity,
} from "@/lib/inactivity";

// Only genuine user input counts. Token renewal and API polling never dispatch
// these DOM events, and synthetic events (isTrusted === false) are ignored.
const ACTIVITY_EVENTS = [
  "click",
  "mousemove",
  "keydown",
  "scroll",
  "wheel",
  "touchstart",
] as const;

// Module-level so remounts of the layout (one per route) cannot start a second logout.
let logoutInFlight = false;

const revokeRefreshToken = async (
  refreshToken: string | undefined,
  libraryRevoke: () => Promise<void>
): Promise<void> => {
  if (!refreshToken) return;
  const revokeUrl = getCognitoRevokeUrl();
  if (!revokeUrl) {
    await libraryRevoke();
    return;
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REVOKE_TIMEOUT_MS);
  try {
    await fetch(revokeUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        token: refreshToken,
        client_id: getAuthConfig().clientId,
      }),
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
};

/**
 * Logs the user out after INACTIVITY_TIMEOUT_MS without user input, across all
 * tabs. Mount only while the user is authenticated.
 */
export const useInactivityLogout = (): void => {
  const auth = useAuth();
  const navigate = useNavigate();
  const authRef = useRef(auth);
  const navigateRef = useRef(navigate);
  authRef.current = auth;
  navigateRef.current = navigate;

  useEffect(() => {
    const { enableBasicAuth } = getAuthConfig();
    let disposed = false;
    let lastLocalActivity = Date.now();
    let lastWrite = 0;

    const getLastActivity = (): number =>
      readLastActivity() ?? lastLocalActivity;

    const isExpired = (): boolean =>
      Date.now() - getLastActivity() >= INACTIVITY_TIMEOUT_MS;

    const runLogout = async (notifyOtherTabs: boolean): Promise<void> => {
      if (logoutInFlight) return;
      logoutInFlight = true;
      // Set first so ProtectedRoute does not attempt a silent sign-in against
      // the still-live Hosted UI session while we tear down.
      setLogoutInProgress(true);
      stop();

      const current = authRef.current;
      const logoutUrl = getCognitoLogoutUrl();

      try {
        if (enableBasicAuth) {
          useAuthStore.getState().logout();
          clearLastActivity();
          if (notifyOtherTabs) signalLogoutToOtherTabs();
          logoutInFlight = false;
          navigateRef.current("/login", { replace: true });
          return;
        }

        current.stopSilentRenew();
        const refreshToken = current.user?.refresh_token;

        useAuthStore.getState().logout();
        useAuthStore.getState().clearRoles();

        if (notifyOtherTabs) {
          // Signal before the slow network steps so other tabs react immediately.
          signalLogoutToOtherTabs();
        }

        try {
          await revokeRefreshToken(refreshToken, () =>
            current.revokeTokens(["refresh_token"])
          );
        } catch (error) {
          console.warn(
            "Inactivity logout: token revocation failed",
            error instanceof Error ? error.name : "unknown"
          );
        }

        try {
          await current.removeUser();
        } catch (error) {
          console.warn(
            "Inactivity logout: removing cached user failed",
            error instanceof Error ? error.name : "unknown"
          );
        }

        clearLastActivity();

        if (logoutUrl) {
          window.location.assign(logoutUrl);
          return;
        }
        logoutInFlight = false;
        navigateRef.current("/login", { replace: true });
      } catch (error) {
        console.error(
          "Inactivity logout failed",
          error instanceof Error ? error.message : "unknown"
        );
        window.location.assign("/login");
      }
    };

    const checkInactivity = (): void => {
      if (disposed) return;
      if (isExpired()) void runLogout(true);
    };

    const onActivity = (event: Event): void => {
      if (disposed || !event.isTrusted) return;
      // After sleep/background the timer may not have fired yet: expiry wins
      // over this input, so the session cannot be revived once it has lapsed.
      if (isExpired()) {
        void runLogout(true);
        return;
      }
      const now = Date.now();
      lastLocalActivity = now;
      if (now - lastWrite >= ACTIVITY_WRITE_THROTTLE_MS) {
        lastWrite = now;
        writeLastActivity(now);
      }
    };

    const onStorage = (event: StorageEvent): void => {
      if (event.key === LOGOUT_SIGNAL_STORAGE_KEY && event.newValue !== null) {
        void runLogout(false);
      }
    };

    const onVisibility = (): void => {
      if (document.visibilityState === "visible") checkInactivity();
    };

    const intervalId = window.setInterval(
      checkInactivity,
      INACTIVITY_CHECK_INTERVAL_MS
    );

    function stop(): void {
      disposed = true;
      window.clearInterval(intervalId);
      ACTIVITY_EVENTS.forEach((name) =>
        window.removeEventListener(name, onActivity, true)
      );
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", checkInactivity);
      window.removeEventListener("pageshow", checkInactivity);
      document.removeEventListener("visibilitychange", onVisibility);
    }

    // Init: honour the stored timestamp so a refresh / new route does not
    // restart the clock. Only seed it when none exists yet.
    const stored = readLastActivity();
    const now = Date.now();
    if (stored === null || stored > now) {
      writeLastActivity(now);
      lastWrite = now;
    } else if (now - stored >= INACTIVITY_TIMEOUT_MS) {
      void runLogout(true);
      return stop;
    }

    ACTIVITY_EVENTS.forEach((name) =>
      window.addEventListener(name, onActivity, {
        capture: true,
        passive: true,
      })
    );
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", checkInactivity);
    window.addEventListener("pageshow", checkInactivity);
    document.addEventListener("visibilitychange", onVisibility);

    return stop;
  }, []);
};
