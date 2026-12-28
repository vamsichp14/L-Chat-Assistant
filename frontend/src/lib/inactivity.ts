/**
 * Session-scoped inactivity helpers used by InactivityMonitor and ProtectedRoute.
 */

type StoredInactivity = {
  /** ISO timestamp of the most recent activity */
  activity: string;
  logoutInProgress: boolean;
};

const STORE_KEY = "limas-inactivity-session";
const DEFAULT_STORE: StoredInactivity = {
  activity: new Date().toISOString(),
  logoutInProgress: false,
};

function read(): StoredInactivity {
  try {
    const v = window.sessionStorage.getItem(STORE_KEY);
    if (!v) return { ...DEFAULT_STORE };
    return JSON.parse(v);
  } catch {
    return { ...DEFAULT_STORE };
  }
}

function write(updated: StoredInactivity): void {
  try {
    window.sessionStorage.setItem(STORE_KEY, JSON.stringify(updated));
  } catch {
    // silently degrade when storage is not available
  }
}

/**
 * Number of milliseconds a session may stay idle before automatic logout.
 */
export const ACTIVITY_TIMEOUT: number = (() => {
  // Allow runtime override through window config (LIMAS 3.0)
  const runtime = (window as any)?.configuration?.INACTIVITY_TIMEOUT_MINUTES;
  if (typeof runtime === "number" && runtime > 0) {
    return runtime * 60_000;
  }
  // Default: same as Cognito default refresh-token lifetime (minutes)
  return 30 * 60_000;
})();

/**
 * Refresh the activity timestamp. Called by the InactivityMonitor every time
 * user input is detected (mouse, keyboard, touch, scroll).
 */
export function resetInactivitySession(): void {
  write({ activity: new Date().toISOString(), logoutInProgress: false });
}

/**
 * Mark that an inactivity-initiated logout is in progress.
 * ProtectedRoute reads this to avoid racing a silent re-login.
 */
export function startInactivityLogout(): void {
  write({ activity: read().activity, logoutInProgress: true });
}

/**
 * Has the current session been logged out because of inactivity?
 * ProtectedRoute reads this to suppress the OIDC re-login attempt.
 */
export function isLogoutInProgress(): boolean {
  return read().logoutInProgress;
}

/**
 * Elapsed ms since the most recent activity.
 */
export function idleDurationMs(): number {
  return Date.now() - new Date(read().activity).getTime();
}
