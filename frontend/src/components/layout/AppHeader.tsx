import { useTranslation } from "react-i18next";
import { Moon, Sun, Globe, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useThemeStore } from "@/stores/themeStore";
import { useAuthStore, User as authStoreUser } from "@/stores/authStore";
import { useNavigate } from "react-router-dom";
import { useAuth } from "react-oidc-context";
import { getAuthConfig, getCognitoLogoutUrl } from "@/config/authConfig";
import { useEffect, useState } from "react";

const languages = [
  { code: "en", label: "English" },
  { code: "de", label: "Deutsch" },
  { code: "fr", label: "Français" },
];

export const AppHeader = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const currentTheme = useThemeStore((state) => state.theme);
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const isBasicAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const auth = useAuth();
  const { enableBasicAuth } = getAuthConfig();
  const [loggedInUser, setLoggedInUser] = useState<authStoreUser>();

  const handleLanguageChange = (langCode: string) => {
    i18n.changeLanguage(langCode);
    localStorage.setItem("language", langCode);
  };
  useEffect(() => {
    const checkAuth = async () => {
      if (enableBasicAuth && isBasicAuthenticated) {
        setLoggedInUser(user);
      } else if (!enableBasicAuth && auth.isAuthenticated) {
        const oidcUser = auth.user?.profile;
        setLoggedInUser({
          firstName: oidcUser.name ?? oidcUser.given_name ?? oidcUser.email,
          lastName: oidcUser.family_name,
          company: "",
          email: oidcUser?.email,
          id: oidcUser.sub,
          username:
            oidcUser?.preferred_username ??
            (oidcUser?.["cognito:username"] as string | undefined) ??
            oidcUser?.email,
        });
      }
    };
    checkAuth();
  }, [isBasicAuthenticated, auth.isAuthenticated, enableBasicAuth]);

  const handleLogout = async () => {
    if (enableBasicAuth) {
      // Basic auth logout
      logout();
      navigate("/login");
    } else {
      // OAuth logout
      try {
        const cognitoLogoutUrl = getCognitoLogoutUrl();
        if (cognitoLogoutUrl) {
          await auth.removeUser();
          window.location.assign(cognitoLogoutUrl);
          return;
        }
        await auth.signoutRedirect();
      } catch (error) {
        console.error("Logout error:", error);
        // Fallback to local logout
        logout();
        navigate("/login");
      }
    }
  };

  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <img
          src={currentTheme === "dark" ? "/LIMASlight.svg" : "/LIMASdark.svg"}
          alt="Logo"
          className="h-12 w-24 object-contain"
        />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          Version: {__APP_VERSION__}
        </span>
        {/* Language Selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <Globe className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-popover z-50">
            {languages.map((lang) => (
              <DropdownMenuItem
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={i18n.language === lang.code ? "bg-accent" : ""}
              >
                {lang.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme Toggle */}
        <Button variant="ghost" size="icon" onClick={toggleTheme}>
          {theme === "light" ? (
            <Moon className="h-5 w-5" />
          ) : (
            <Sun className="h-5 w-5" />
          )}
        </Button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2">
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
                {loggedInUser?.firstName?.[0]}
                {loggedInUser?.lastName?.[0]}
              </div>
              <span className="hidden md:inline">{loggedInUser?.email || loggedInUser?.username}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-popover z-50">
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              {t("common.logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
