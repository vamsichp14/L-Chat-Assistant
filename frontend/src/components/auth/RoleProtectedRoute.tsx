import { useMemo } from "react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "react-oidc-context";

import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { extractRolesFromToken } from "@/lib/authRoles";

interface RoleProtectedRouteProps {
  children: ReactNode;
  allowedRoles: readonly string[];
}

export function RoleProtectedRoute({
  children,
  allowedRoles,
}: RoleProtectedRouteProps) {
  const auth = useAuth();
  const location = useLocation();

  // Derive roles directly from the live access token so the check is always
  // in sync with the identity provider — bypasses the Zustand store write
  // that may not have completed when this guard evaluates on a hard refresh.
  const tokenRoles = useMemo(
    () =>
      auth.user?.access_token
        ? extractRolesFromToken(auth.user.access_token)
        : [],
    [auth.user?.access_token]
  );

  // Block evaluation while OIDC is restoring its session or completing a
  // background token exchange. Also hold the spinner when the user object is
  // not yet hydrated after a successful authentication event.
  if (
    auth.isLoading ||
    auth.activeNavigator ||
    (auth.isAuthenticated && !auth.user?.access_token)
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const normalizedAllowedRoles = allowedRoles.map((role) =>
    role.trim().toLowerCase()
  );

  const hasAccess = normalizedAllowedRoles.some((allowedRole) =>
    tokenRoles.includes(allowedRole)
  );

  if (!hasAccess) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
