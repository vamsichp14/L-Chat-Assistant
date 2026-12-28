import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "react-oidc-context";
import { useThemeStore } from "@/stores/themeStore";
import {
  extractRolesFromToken,
  hasAdminRole,
  hasSuperuserRole,
} from "@/lib/authRoles";

export default function OAuthCallback() {
  const navigate = useNavigate();
  const auth = useAuth();
  const currentTheme = useThemeStore((state) => state.theme);
  useEffect(() => {
    // The react-oidc-context library handles the callback automatically
    // We just need to handle the navigation after successful authentication
    if (auth.isAuthenticated) {
      const accessToken = auth.user?.access_token;

      if (!accessToken) {
        return;
      }

      const roles = extractRolesFromToken(accessToken);

      if (hasSuperuserRole(roles)) {
        navigate("/system-user-dashboard", { replace: true });
        return;
      }

      if (hasAdminRole(roles)) {
        navigate("/features", { replace: true });
        return;
      }

      // Neither role — fall back to login
      navigate("/login", { replace: true });
    } else if (auth.error) {
      // Handle authentication error
      console.error("OAuth error:", auth.error);
      navigate("/login", { replace: true });
    }
  }, [auth.isAuthenticated, auth.error, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-primary/50  bg-[length:200%_200%] animate-gradient-random">
      <div className="text-center">
        <div className="h-10 w-20 flex items-center justify-center mb-4 mx-auto">
          <img
            src={currentTheme === "dark" ? "/kpitlight.svg" : "/kpitdark.svg"}
            alt="KPIT logo"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="h-20 w-40 flex items-center justify-center mb-4 mx-auto">
          <img
            src={currentTheme === "dark" ? "/LIMASlight.svg" : "/LIMASdark.svg"}
            alt="LIMAS logo"
            className="h-full w-full object-contain"
          />
        </div>
        <p className="text-sm text-muted-foreground">
          Please wait while we complete your login
        </p>
        <div className="mt-6">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </div>
      </div>
    </div>
  );
}
