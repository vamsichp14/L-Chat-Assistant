import { ROLE_ADMIN, ROLE_SUPERUSER } from "@/lib/authRoles";

export type AssistantIntentId =
  | "SYSTEM_USERS_COUNT"
  | "DISABLED_SYSTEM_USERS_COUNT"
  | "USER_GROUPS_COUNT"
  | "PROFILES_COUNT"
  | "FLOATING_LICENSES_COUNT"
  | "STANDARD_LICENSES_COUNT"
  | "SUMMARY_OVERVIEW"
  | "USER_GROUP_COUNT"
  | "USER_GROUP_LIST"
  | "USER_PROFILE_LIST"
  | "USER_LICENSE_LIST"
  | "USER_LICENSE_EXPIRY"
  | "EXPIRING_LICENSE_LIST"
  | "GROUP_USER_COUNT"
  | "GROUP_USER_LIST"
  | "USER_STATUS";

export type AssistantRole = typeof ROLE_ADMIN | typeof ROLE_SUPERUSER;

export interface AssistantIntent {
  id: AssistantIntentId;
  label: string;
  sampleQuestion: string;
  aliases: readonly string[];
  requiredRoles: readonly AssistantRole[];
  parameterized?: boolean;
  route?: string;
  routeLabel?: string;
}

/**
 * Static allow-listed intent catalog for the zero-LLM LIMAS 3.0 Assistant.
 *
 * Includes both aggregate summary intents and parameterized read-only intents.
 * No arbitrary endpoints, SQL queries, or mutating actions can be dispatched.
 * Role gating here is UX-only; backend @PreAuthorize remains authoritative.
 */
export const ASSISTANT_INTENTS: readonly AssistantIntent[] = [
  {
    id: "USER_GROUP_COUNT",
    label: "User Group Count",
    sampleQuestion: "How many groups are assigned to john.smith?",
    aliases: [],
    requiredRoles: [ROLE_ADMIN],
    parameterized: true,
    route: "/system-users",
    routeLabel: "Open System Users",
  },
  {
    id: "USER_GROUP_LIST",
    label: "User Groups Assigned",
    sampleQuestion: "Which groups are assigned to john.smith?",
    aliases: [],
    requiredRoles: [ROLE_ADMIN],
    parameterized: true,
    route: "/system-users",
    routeLabel: "Open System Users",
  },
  {
    id: "USER_PROFILE_LIST",
    label: "User Profiles Assigned",
    sampleQuestion: "Which profiles are assigned to john.smith?",
    aliases: [],
    requiredRoles: [ROLE_ADMIN],
    parameterized: true,
    route: "/system-users",
    routeLabel: "Open System Users",
  },
  {
    id: "USER_STATUS",
    label: "User Status",
    sampleQuestion: "Is john.smith active or disabled?",
    aliases: [],
    requiredRoles: [ROLE_ADMIN],
    parameterized: true,
    route: "/system-users",
    routeLabel: "Open System Users",
  },
  {
    id: "USER_LICENSE_LIST",
    label: "User Licenses",
    sampleQuestion: "What licenses does john.smith have?",
    aliases: [],
    requiredRoles: [ROLE_SUPERUSER],
    parameterized: true,
    route: "/users-licenses",
    routeLabel: "Open User Licenses",
  },
  {
    id: "USER_LICENSE_EXPIRY",
    label: "User License Expiry",
    sampleQuestion: "When does john.smith's license expire?",
    aliases: [],
    requiredRoles: [ROLE_SUPERUSER],
    parameterized: true,
    route: "/users-licenses",
    routeLabel: "Open User Licenses",
  },
  {
    id: "EXPIRING_LICENSE_LIST",
    label: "Expiring Licenses",
    sampleQuestion: "Which licenses expire this month?",
    aliases: [],
    requiredRoles: [ROLE_SUPERUSER],
    parameterized: true,
    route: "/reports",
    routeLabel: "Open Reports",
  },
  {
    id: "GROUP_USER_COUNT",
    label: "Group User Count",
    sampleQuestion: "How many users are in the Engineering group?",
    aliases: [],
    requiredRoles: [ROLE_ADMIN, ROLE_SUPERUSER],
    parameterized: true,
    route: "/groups",
    routeLabel: "Open User Groups",
  },
  {
    id: "GROUP_USER_LIST",
    label: "Group User List",
    sampleQuestion: "Which users belong to the Engineering group?",
    aliases: [],
    requiredRoles: [ROLE_ADMIN, ROLE_SUPERUSER],
    parameterized: true,
    route: "/groups",
    routeLabel: "Open User Groups",
  },
  {
    id: "DISABLED_SYSTEM_USERS_COUNT",
    label: "Disabled System Users",
    sampleQuestion: "How many disabled system users?",
    aliases: [
      "how many disabled system users",
      "count disabled system users",
      "show total disabled system users",
      "total disabled system users",
      "disabled system user count",
      "disabled system users",
      "how many disabled users",
      "count disabled users",
      "disabled users",
      "inactive system users",
    ],
    requiredRoles: [ROLE_ADMIN],
    route: "/system-users",
    routeLabel: "Open System Users",
  },
  {
    id: "SYSTEM_USERS_COUNT",
    label: "System Users",
    sampleQuestion: "How many system users?",
    aliases: [
      "how many system users",
      "count system users",
      "show total system users",
      "total system users",
      "system user count",
      "number of system users",
      "show system users count",
      "system users",
    ],
    requiredRoles: [ROLE_ADMIN],
    route: "/system-users",
    routeLabel: "Open System Users",
  },
  {
    id: "USER_GROUPS_COUNT",
    label: "User Groups",
    sampleQuestion: "How many user groups?",
    aliases: [
      "how many user groups",
      "count user groups",
      "show total user groups",
      "total user groups",
      "user group count",
      "number of user groups",
      "how many groups",
      "count groups",
      "user groups",
    ],
    requiredRoles: [ROLE_ADMIN, ROLE_SUPERUSER],
    route: "/groups",
    routeLabel: "Open User Groups",
  },
  {
    id: "PROFILES_COUNT",
    label: "Profiles",
    sampleQuestion: "How many profiles?",
    aliases: [
      "how many profiles",
      "count profiles",
      "show total profiles",
      "total profiles",
      "profile count",
      "number of profiles",
      "how many product profiles",
      "product profiles",
      "profiles",
    ],
    requiredRoles: [ROLE_ADMIN, ROLE_SUPERUSER],
    route: "/profiles",
    routeLabel: "Open Profiles",
  },
  {
    id: "FLOATING_LICENSES_COUNT",
    label: "Floating Licenses",
    sampleQuestion: "How many floating licenses?",
    aliases: [
      "how many floating licenses",
      "count floating licenses",
      "show total floating licenses",
      "total floating licenses",
      "floating license count",
      "number of floating licenses",
      "floating licenses",
    ],
    requiredRoles: [ROLE_SUPERUSER],
    route: "/reports",
    routeLabel: "Open Reports",
  },
  {
    id: "STANDARD_LICENSES_COUNT",
    label: "Standard Licenses",
    sampleQuestion: "How many standard licenses?",
    aliases: [
      "how many standard licenses",
      "count standard licenses",
      "show total standard licenses",
      "total standard licenses",
      "standard license count",
      "number of standard licenses",
      "standard licenses",
    ],
    requiredRoles: [ROLE_SUPERUSER],
    route: "/reports",
    routeLabel: "Open Reports",
  },
  {
    id: "SUMMARY_OVERVIEW",
    label: "Summary Overview",
    sampleQuestion: "Show summary",
    aliases: [
      "show summary",
      "summary",
      "overview",
      "show overview",
      "show all counts",
      "all counts",
      "limas summary",
      "dashboard summary",
    ],
    requiredRoles: [ROLE_ADMIN, ROLE_SUPERUSER],
  },
] as const;
