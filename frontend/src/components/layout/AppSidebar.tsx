import React from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Contact,
  FileText,
  Grid3x3,
  KeyRound,
  LayoutDashboard,
  Package,
  PanelLeftClose,
  Server,
  Settings2,
  ShieldCheck,
  Upload,
  Users,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuthStore } from "@/stores/authStore";
import {
  canAccessPortalItem,
  type PortalAccessKey,
} from "@/lib/portalAccess";

// ─── Menu item type ───────────────────────────────────────────────────────────

interface PortalMenuItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  accessKey: PortalAccessKey;
}

// ─── Full menu configuration ──────────────────────────────────────────────────

const portalMenuItems: PortalMenuItem[] = [
  {
    title: "System User Dashboard",
    url: "/system-user-dashboard",
    icon: LayoutDashboard,
    accessKey: "systemUserDashboard",
  },
  {
    title: "User Licenses",
    url: "/users-licenses",
    icon: Users,
    accessKey: "usersLicenses",
  },
  {
    title: "Reports",
    url: "/reports",
    icon: FileText,
    accessKey: "reports",
  },
  {
    title: "Floating License Configurations",
    url: "/floating-license-configurations",
    icon: Settings2,
    accessKey: "floatingLicenseConfigurations",
  },
  {
    title: "Standard License Configurations",
    url: "/standard-license-configurations",
    icon: KeyRound,
    accessKey: "standardLicenseConfigurations",
  },
  {
    title: "Features & Updates",
    url: "/features",
    icon: Package,
    accessKey: "featuresUpdates",
  },
  {
    title: "Profiles",
    url: "/profiles",
    icon: Contact,
    accessKey: "profiles",
  },
  {
    title: "User Groups",
    url: "/groups",
    icon: Grid3x3,
    accessKey: "userGroups",
  },
  {
    title: "System Users",
    url: "/system-users",
    icon: ShieldCheck,
    accessKey: "systemUsers",
  },
  {
    title: "Server Licensing",
    url: "/server-licensing",
    icon: Server,
    accessKey: "serverLicensing",
  },
  {
    title: "Server License Import",
    url: "/server-license-import",
    icon: Upload,
    accessKey: "serverLicenseImport",
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export const AppSidebar = () => {
  const { t } = useTranslation();
  const { open, toggleSidebar } = useSidebar();
  const roles = useAuthStore((state) => state.roles);

  const visibleMenuItems = portalMenuItems.filter((item) =>
    canAccessPortalItem(roles, item.accessKey)
  );

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={toggleSidebar}
                  tooltip={t("nav.toggleSidebar")}
                  className="hover:bg-sidebar-accent/50"
                >
                  <PanelLeftClose className="h-4 w-4" />

                  {open && <span>{t("nav.toggleSidebar")}</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>

              {visibleMenuItems.map((item) => {
                const Icon = item.icon;

                return (
                  <SidebarMenuItem key={item.accessKey}>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                    >
                      <NavLink
                        to={item.url}
                        className={({ isActive }) =>
                          isActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground"
                            : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        }
                      >
                        <Icon className="h-4 w-4" />

                        {open && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};
