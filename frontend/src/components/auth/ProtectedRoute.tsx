import { ReactNode, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "react-oidc-context";
import { useAuthStore } from "@/stores/authStore";
import { getAuthConfig } from "@/config/authConfig";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { InactivityMonitor } from "@/components/auth/InactivityMonitor";
import { isLogoutInProgress } from "@/lib/inactivity";

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const location = useLocation();
  const auth = useAuth();
  const { enableBasicAuth } = getAuthConfig();
  const {
    isAuthenticated: basicAuthAuthenticated,
    setUser,
    setAuthenticated,
  } = useAuthStore();

  // Sync OAuth user data to auth store
  useEffect(() => {
    if (!enableBasicAuth && auth.isAuthenticated && auth.user) {
      const profile = auth.user.profile;
      setUser({
        id: (profile.sub as string) || "",
        username:
          (profile.preferred_username as string) ||
          (profile.email as string) ||
          "",
        firstName: (profile.given_name as string) || "",
        lastName: (profile.family_name as string) || "",
        email: (profile.email as string) || "",
        company: (profile.company as string) || "",
      });
      setAuthenticated(true);
    } else if (!enableBasicAuth && !auth.isAuthenticated) {
      setUser(null);
      setAuthenticated(false);
    }
  }, [
    auth.isAuthenticated,
    auth.user,
    enableBasicAuth,
    setUser,
    setAuthenticated,
  ]);

  useEffect(() => {
    // If using OIDC and not authenticated, try to sign in silently
    // After an inactivity logout the Hosted UI session may still be live for a
    // moment, so never attempt a silent re-login until a fresh interactive sign-in.
    if (
      !enableBasicAuth &&
      !auth.isAuthenticated &&
      !auth.isLoading &&
      !auth.activeNavigator &&
      !isLogoutInProgress()
    ) {
      auth.signinSilent().catch(() => {
        // Silent sign-in failed, user needs to login
      });
    }
  }, [auth, enableBasicAuth]);

  // Show loading spinner while checking authentication
  if (!enableBasicAuth && auth.isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  // Check authentication based on enabled auth method
  const isAuthenticated = enableBasicAuth
    ? basicAuthAuthenticated
    : auth.isAuthenticated;

  if (!isAuthenticated) {
    // Redirect to login page, preserving the intended destination
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <>
      <InactivityMonitor />
      {children}
    </>
  );
};
