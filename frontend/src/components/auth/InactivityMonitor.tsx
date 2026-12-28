import { useEffect, useRef, useCallback } from "react";
import { useAuth } from "react-oidc-context";
import { useAuthStore } from "@/stores/authStore";
import {
  ACTIVITY_TIMEOUT,
  idleDurationMs,
  resetInactivitySession,
  startInactivityLogout,
} from "@/lib/inactivity";

/**
 * Zero-UI component that watches for user activity and performs an automatic
 * logout after ACTIVITY_TIMEOUT ms of idle time.
 *
 * Renders nothing visibly.  Mount this inside the authenticated subtree
 * (ProtectedRoute already does).
 */
export const InactivityMonitor = () => {
  const auth = useAuth();
  const logout = useAuthStore((state) => state.logout);
  const lastActivityRef = useRef(Date.now());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleCheck = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const idle = idleDurationMs();
      if (idle >= ACTIVITY_TIMEOUT) {
        startInactivityLogout();
        logout();

        // Sign the user out at the OP as well so the Hosted UI does not
        // keep a live session.
        auth.signoutRedirect().catch(() => {
          // worst case: the redirect still logs the user out locally
        });
      } else {
        scheduleCheck();
      }
    }, ACTIVITY_TIMEOUT);
  }, [auth, logout]);

  const handleActivity = useCallback(() => {
    const now = Date.now();
    // Throttle to avoid excessive sessionStorage writes on rapid events.
    if (now - lastActivityRef.current < 5_000) return;
    lastActivityRef.current = now;
    resetInactivitySession();
  }, []);

  useEffect(() => {
    const events: Array<keyof WindowEventMap> = [
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "mousemove",
      "wheel",
    ];

    events.forEach((event) => window.addEventListener(event, handleActivity, { passive: true }));

    resetInactivitySession();
    scheduleCheck();

    return () => {
      events.forEach((event) => window.removeEventListener(event, handleActivity));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [handleActivity, scheduleCheck]);

  return null;
};
