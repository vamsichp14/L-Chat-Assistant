import { ROLE_ADMIN, ROLE_SUPERUSER } from "@/lib/authRoles";
import type { AssistantIntentId } from "./intentCatalog";

export interface DeepLinkRouteMeta {
  route: string;
  paramName: "userId" | "groupId";
  label: string;
  requiredRoles: readonly string[];
}

/**
 * Approved static route metadata for record-specific assistant deep links.
 * Uses numeric resource IDs only — never usernames, emails, UUIDs, or tokens.
 */
export const ASSISTANT_DEEP_LINK_ROUTES: Partial<
  Record<AssistantIntentId, DeepLinkRouteMeta>
> = {
  USER_GROUP_COUNT: {
    route: "/system-users",
    paramName: "userId",
    label: "Open System Users",
    requiredRoles: [ROLE_ADMIN],
  },
  USER_GROUP_LIST: {
    route: "/system-users",
    paramName: "userId",
    label: "Open System Users",
    requiredRoles: [ROLE_ADMIN],
  },
  USER_PROFILE_LIST: {
    route: "/system-users",
    paramName: "userId",
    label: "Open System Users",
    requiredRoles: [ROLE_ADMIN],
  },
  USER_STATUS: {
    route: "/system-users",
    paramName: "userId",
    label: "Open System Users",
    requiredRoles: [ROLE_ADMIN],
  },
  USER_LICENSE_LIST: {
    route: "/users-licenses",
    paramName: "userId",
    label: "Open User Licenses",
    requiredRoles: [ROLE_SUPERUSER],
  },
  USER_LICENSE_EXPIRY: {
    route: "/users-licenses",
    paramName: "userId",
    label: "Open User Licenses",
    requiredRoles: [ROLE_SUPERUSER],
  },
  GROUP_USER_COUNT: {
    route: "/groups",
    paramName: "groupId",
    label: "Open User Groups",
    requiredRoles: [ROLE_ADMIN, ROLE_SUPERUSER],
  },
  GROUP_USER_LIST: {
    route: "/groups",
    paramName: "groupId",
    label: "Open User Groups",
    requiredRoles: [ROLE_ADMIN, ROLE_SUPERUSER],
  },
};

export interface BuiltDeepLink {
  url: string;
  label: string;
}

/**
 * Builds a safe record-specific deep link containing only a validated positive
 * numeric ID and assistantFocus=true.
 *
 * Returns null if:
 * - intent has no approved record deep-link route,
 * - caller lacks required role (never reveals link to unauthorized callers),
 * - resourceId is missing, ambiguous, non-integer, or <= 0.
 */
export function buildAssistantDeepLink(
  intentId: AssistantIntentId,
  resourceId: number | null | undefined,
  userRoles: readonly string[]
): BuiltDeepLink | null {
  const meta = ASSISTANT_DEEP_LINK_ROUTES[intentId];
  if (!meta) {
    return null;
  }

  const normalizedRoles = userRoles.map((role) => role.trim().toLowerCase());
  const isAuthorized = meta.requiredRoles.some((required) =>
    normalizedRoles.includes(required)
  );
  if (!isAuthorized) {
    return null;
  }

  if (
    typeof resourceId !== "number" ||
    !Number.isSafeInteger(resourceId) ||
    resourceId <= 0
  ) {
    return null;
  }

  const params = new URLSearchParams();
  params.set(meta.paramName, String(resourceId));
  params.set("assistantFocus", "true");

  return {
    url: `${meta.route}?${params.toString()}`,
    label: meta.label,
  };
}

/**
 * Parses assistantFocus query parameters safely.
 * Returns null during normal navigation (when assistantFocus !== "true").
 */
export function parseAssistantFocusParams(
  searchParams: URLSearchParams,
  paramName: "userId" | "groupId"
): { active: true; targetId: number | null } | { active: false; targetId: null } {
  if (searchParams.get("assistantFocus") !== "true") {
    return { active: false, targetId: null };
  }

  const raw = searchParams.get(paramName);
  if (!raw || !/^\d+$/.test(raw.trim())) {
    return { active: true, targetId: null };
  }

  const parsed = Number(raw.trim());
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return { active: true, targetId: null };
  }

  return { active: true, targetId: parsed };
}
