import { lazy, ReactNode, Suspense } from "react";
import { AppSidebar } from "./AppSidebar";
import { AppHeader } from "./AppHeader";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppFooter } from "./AppFooter";
import { ProtectedRoute } from "../auth/ProtectedRoute";

const AssistantWidget = lazy(() =>
  import("@/components/assistant/AssistantWidget").then((module) => ({
    default: module.AssistantWidget,
  }))
);

interface AppLayoutProps {
  children: ReactNode;
}

export const AppLayout = ({ children }: AppLayoutProps) => {
  return (
    <ProtectedRoute>
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-background">
          <AppSidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <AppHeader />
            <main className="flex-1 overflow-y-auto">
              <div className="container mx-auto p-6 animate-in fade-in-0 duration-500">
                {children}
              </div>
            </main>
            <AppFooter />
          </div>
        </div>
        <Suspense fallback={null}>
          <AssistantWidget />
        </Suspense>
      </SidebarProvider>
    </ProtectedRoute>
  );
};
