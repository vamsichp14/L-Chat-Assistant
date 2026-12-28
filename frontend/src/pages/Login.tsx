import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "react-oidc-context";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { getAuthConfig } from "@/config/authConfig";
import { Separator } from "@/components/ui/separator";
import { useThemeStore } from "@/stores/themeStore";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const auth = useAuth();
  const login = useAuthStore((state) => state.login);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { enableBasicAuth } = getAuthConfig();
  const currentTheme = useThemeStore((state) => state.theme);

  // Redirect if already authenticated — honor deep-linked navigation history
  useEffect(() => {
    const from =
      (location.state as { from?: { pathname?: string } } | null)?.from
        ?.pathname ?? "/dashboard";

    if (enableBasicAuth && isAuthenticated) {
      navigate(from, { replace: true });
    } else if (!enableBasicAuth && auth.isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [
    isAuthenticated,
    auth.isAuthenticated,
    navigate,
    location,
    enableBasicAuth,
  ]);

  const handleBasicAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      toast.error(t("login.emptyFields"));
      return;
    }

    setIsLoading(true);

    const success = await login(username, password);

    setIsLoading(false);

    if (success) {
      toast.success(t("login.success"));
      const from =
        (location.state as { from?: { pathname?: string } } | null)?.from
          ?.pathname ?? "/dashboard";
      navigate(from, { replace: true });
    } else {
      toast.error(t("login.invalidCredentials"));
    }
  };

  const handleOAuthLogin = async () => {
    try {
      await auth.signinRedirect();
    } catch (error) {
      console.error("OAuth login error:", error);
      toast.error("Failed to initiate OAuth login");
    }
  };

  if (auth.error) {
    console.error("OAuth login error:", auth.error);
    toast.error("Failed to initiate OAuth login");
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleBasicAuthSubmit(e as any);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-primary/50  bg-[length:200%_200%] animate-gradient-random">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="text-center">
          <div className="h-14 w-32 flex items-center justify-center mb-4 mx-auto">
            <img
              src={currentTheme === "dark" ? "/kpitlight.svg" : "/kpitdark.svg"}
              alt="KPIT Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="h-60 w-60 flex items-center justify-center mb-4 mx-auto">
            <img
              src={
                currentTheme === "dark" ? "/LIMASlight.svg" : "/LIMASdark.svg"
              }
              alt="LIMAS Logo"
              className="h-full w-full object-contain"
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* OAuth Login - Primary method when basic auth is disabled */}
          {!enableBasicAuth && (
            <div className="space-y-4">
              <Button
                type="button"
                onClick={handleOAuthLogin}
                disabled={auth.isLoading}
                className="w-full"
                size="lg"
              >
                <LogIn className="mr-2 h-5 w-5" />
                {auth.isLoading ? "Redirecting..." : t("login.signInOAuth")}
              </Button>
              <CardDescription className="text-base text-center">
                {enableBasicAuth ? t("login.subtitle") : t("common.copyright")}
              </CardDescription>
            </div>
          )}

          {/* Basic Auth - Only shown when enabled */}
          {enableBasicAuth && (
            <>
              <form onSubmit={handleBasicAuthSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">{t("login.username")}</Label>
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Enter username"
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">{t("login.password")}</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Enter password"
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? t("common.loading") : t("login.loginButton")}
                </Button>
              </form>

              {/* Demo Credentials for basic auth */}
              <div className="rounded-lg bg-muted p-4 text-sm">
                <p className="font-medium text-foreground mb-1">
                  {t("login.demoCredentials")}
                </p>
                <p className="text-muted-foreground">
                  {t("login.username")}:{" "}
                  <code className="text-foreground">admin</code>
                </p>
                <p className="text-muted-foreground">
                  {t("login.password")}:{" "}
                  <code className="text-foreground">admin</code>
                </p>
              </div>

              {/* Divider before OAuth option */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    {t("login.orContinueWith")}
                  </span>
                </div>
              </div>

              {/* OAuth as secondary option when basic auth is enabled */}
              <Button
                type="button"
                variant="outline"
                onClick={handleOAuthLogin}
                disabled={auth.isLoading}
                className="w-full"
              >
                <LogIn className="mr-2 h-4 w-4" />
                {auth.isLoading ? "Redirecting..." : "Sign in with OAuth"}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
