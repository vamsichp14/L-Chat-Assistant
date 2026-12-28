import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import Login from "./pages/Login";
import OAuthCallback from "./pages/OAuthCallback";
import "@/i18n";
import { useThemeStore } from "@/stores/themeStore";
import { AuthProvider } from "./components/auth/AuthProvider";
import { RoleProtectedRoute } from "./components/auth/RoleProtectedRoute";
import { ROLE_ADMIN, ROLE_SUPERUSER } from "@/lib/authRoles";

// Lazy load pages for better performance
const Dashboard = lazy(() => import("./pages/Dashboard"));
const ProfilesCardView = lazy(() => import("./pages/ProfilesCardView"));
const Features = lazy(() => import("./pages/Features"));
const UsersAndLicenses = lazy(() => import("./pages/UsersAndLicenses"));
const SystemUsers = lazy(() => import("./pages/SystemUsers"));
const Groups = lazy(() => import("./pages/Groups"));
const Settings = lazy(() => import("./pages/Settings"));
const SystemUserDashboard = lazy(
  () => import("./pages/SystemUserDashboard")
);
const Reports = lazy(() => import("./pages/Reports"));
const FloatingLicenseConfigurations = lazy(
  () => import("./pages/FloatingLicenseConfigurations")
);
const ServerLicensing = lazy(() => import("./pages/ServerLicensing"));
const ServerLicenseImport = lazy(() => import("./pages/ServerLicenseImport"));
const StandardLicenseConfigurations = lazy(
  () => import("./pages/StandardLicenseConfigurations")
);
const NotFound = lazy(() => import("./pages/NotFound"));

const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
      <p className="mt-4 text-muted-foreground">Loading...</p>
    </div>
  </div>
);

const App = () => {
  const theme = useThemeStore((state) => state.theme);

  useEffect(() => {
    // Initialize theme on app load
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <TooltipProvider>
      <Toaster />
      <Sonner />

      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/auth/callback"
                element={<OAuthCallback />}
              />

              <Route
                path="/"
                element={<Navigate to="/login" replace />}
              />

              <Route
                path="/dashboard"
                element={
                  <AppLayout>
                    <Dashboard />
                  </AppLayout>
                }
              />

              <Route
                path="/profiles"
                element={
                  <AppLayout>
                    <ProfilesCardView />
                  </AppLayout>
                }
              />

              <Route
                path="/features"
                element={
                  <AppLayout>
                    <Features />
                  </AppLayout>
                }
              />

              <Route
                path="/users-licenses"
                element={
                  <AppLayout>
                    <UsersAndLicenses />
                  </AppLayout>
                }
              />

              <Route
                path="/system-users"
                element={
                  <AppLayout>
                    <SystemUsers />
                  </AppLayout>
                }
              />

              <Route
                path="/groups"
                element={
                  <AppLayout>
                    <Groups />
                  </AppLayout>
                }
              />

              <Route
                path="/settings/*"
                element={
                  <AppLayout>
                    <Settings />
                  </AppLayout>
                }
              />

              <Route
                path="/reports"
                element={
                  <AppLayout>
                    <Reports />
                  </AppLayout>
                }
              />

              <Route
                path="/floating-license-configurations"
                element={
                  <AppLayout>
                    <FloatingLicenseConfigurations />
                  </AppLayout>
                }
              />

              <Route
                path="/server-licensing"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLE_ADMIN]}>
                    <AppLayout>
                      <ServerLicensing />
                    </AppLayout>
                  </RoleProtectedRoute>
                }
              />

              <Route
                path="/server-license-import"
                element={
                  <AppLayout>
                    <ServerLicenseImport />
                  </AppLayout>
                }
              />

              <Route
                path="/standard-license-configurations"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLE_SUPERUSER]}>
                    <AppLayout>
                      <StandardLicenseConfigurations />
                    </AppLayout>
                  </RoleProtectedRoute>
                }
              />

              <Route
                path="/system-user-dashboard"
                element={
                  <RoleProtectedRoute allowedRoles={[ROLE_SUPERUSER]}>
                    <AppLayout>
                      <SystemUserDashboard />
                    </AppLayout>
                  </RoleProtectedRoute>
                }
              />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  );
};

export default App;
