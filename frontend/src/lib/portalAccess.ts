import { ROLE_ADMIN, ROLE_SUPERUSER } from "@/lib/authRoles";

export const PORTAL_ACCESS = {
  systemUserDashboard: [ROLE_SUPERUSER],
  usersLicenses: [ROLE_SUPERUSER],
  reports: [ROLE_SUPERUSER],
  floatingLicenseConfigurations: [ROLE_SUPERUSER],
  standardLicenseConfigurations: [ROLE_SUPERUSER],

  featuresUpdates: [ROLE_ADMIN],
  profiles: [ROLE_ADMIN],
  userGroups: [ROLE_ADMIN],
  systemUsers: [ROLE_ADMIN],
  serverLicensing: [ROLE_ADMIN],
  serverLicenseImport: [ROLE_ADMIN],
} as const;

export type PortalAccessKey = keyof typeof PORTAL_ACCESS;

export const canAccessPortalItem = (
  roles: string[],
  accessKey: PortalAccessKey
): boolean => {
  const allowedRoles = PORTAL_ACCESS[accessKey];

  return allowedRoles.some((role) => roles.includes(role));
};
