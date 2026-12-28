/**
 * authRoles.ts
 *
 * Utilities for extracting and evaluating roles from a raw JWT access token.
 * Keycloak roles live at resource_access.limas_backend_api.roles, while AWS
 * Cognito groups live at cognito:groups.
 *
 * All role strings are normalised to lowercase so comparisons are
 * case-insensitive regardless of what the identity provider emits.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Role constants — single source of truth
// ─────────────────────────────────────────────────────────────────────────────

export const ROLE_ADMIN = "admin" as const;
export const ROLE_SUPERUSER = "superuser" as const;

// ─────────────────────────────────────────────────────────────────────────────
// Internal token shape — typed only as far as we need
// ─────────────────────────────────────────────────────────────────────────────

interface TokenPayload {
  resource_access?: Record<
    string,
    | {
        roles?: unknown;
      }
    | undefined
  >;
  "cognito:groups"?: unknown;
}

// ─────────────────────────────────────────────────────────────────────────────
// Token decoder
// Avoids a jwt-decode dependency; uses the native atob approach.
// Only the payload (second segment) is decoded — the signature is never read.
// ─────────────────────────────────────────────────────────────────────────────

function decodeTokenPayload(token: string): TokenPayload | null {
  try {
    const segments = token.split(".");

    if (segments.length < 2) {
      return null;
    }

    // Base64url → Base64 → JSON
    const base64 = segments[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const padded =
      base64.padEnd(
        base64.length + ((4 - (base64.length % 4)) % 4),
        "="
      );

    const jsonString = atob(padded);

    return JSON.parse(jsonString) as KeycloakTokenPayload;
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

const BACKEND_CLIENT = "limas_backend_api";

/**
 * Extracts and normalises roles from a raw JWT access token string.
 *
 * Supports Keycloak client roles and AWS Cognito groups. Returns a
 * deduplicated, lowercase array and ignores malformed role values.
 */
export function extractRolesFromToken(accessToken: string): string[] {
  const payload = decodeTokenPayload(accessToken);

  if (!payload) {
    return [];
  }

  const keycloakRoles = payload.resource_access?.[BACKEND_CLIENT]?.roles;
  const cognitoGroups = payload["cognito:groups"];
  const rawRoles = Array.isArray(keycloakRoles)
    ? keycloakRoles
    : Array.isArray(cognitoGroups)
      ? cognitoGroups
      : [];

  return Array.from(
    new Set(
      rawRoles
        .filter((role): role is string => typeof role === "string")
        .map((role) => role.trim().toLowerCase())
        .filter(Boolean)
    )
  ).sort();
}

/**
 * Returns true when the roles array contains the 'admin' role.
 */
export function hasAdminRole(roles: string[]): boolean {
  return roles.includes(ROLE_ADMIN);
}

/**
 * Returns true when the roles array contains the 'superuser' role.
 */
export function hasSuperuserRole(roles: string[]): boolean {
  return roles.includes(ROLE_SUPERUSER);
}
