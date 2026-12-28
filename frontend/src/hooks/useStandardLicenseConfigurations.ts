import { useQuery } from "@tanstack/react-query";

import {
  standardLicenseConfigurationsApi,
  type SlcFeature,
  type SlcFeatureVersion,
  type SlcAccessLevel,
  type SlcProfileAuthorization,
  type SlcSystemUser,
  type SlcSystemUserRole,
  type SlcRawLite,
} from "@/services/api/standardLicenseConfigurations";

// ─── Page view model ──────────────────────────────────────────────────────────

export interface StandardLicenseFeatureView {
  id: string;
  name: string;
  /** Formatted as "v{version}" — prefix skipped if backend already supplies it. */
  version: string;
  /**
   * "Disabled" is the confirmed legacy fallback when no ProfileAuthorization
   * matches this feature for the given profile + role combination.
   * All other values come directly from the backend AccessLevel.accessLevelName.
   */
  accessLevel: string;
  /** Direct child features resolved from the same ProfileAuthorization graph. */
  children: StandardLicenseFeatureView[];
}

export interface StandardLicenseConfigView {
  id: number;
  versionId: number;
  enabled: boolean;
  productProfileId: number;
  productProfileName: string;
  profileRoleId: number;
  profileRoleName: string;
  numberOfLicenses: number;
  numberOfOccupiedLicenses: number;
  maintenanceDate: string | null;
  expirationDate: string | null;
  isCustomerConfig: boolean;
  /** Numeric customer id — used to match CustomerContext from GET /customer. */
  customerId: number | null;
  /** System User context resolved from the /slconfig response graph. */
  systemUserId: number | null;
  systemUserName: string | null;
  systemUserRoleName: string | null;
  systemUserEnabled: boolean | null;
  /** Top-level authorized features only. Each carries its own children array. */
  features: StandardLicenseFeatureView[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Safely resolve a JacksonRef field — after the global interceptor runs, bare
 *  strings that matched a @id have already been replaced with their objects.
 *  Any remaining string is an unresolvable reference; treat it as absent. */
function resolveRef<T>(value: T | string | null | undefined): T | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "string") return null;
  return value as T;
}

function formatVersion(raw: string): string {
  if (!raw) return "";
  return raw.startsWith("v") ? raw : `v${raw}`;
}

/**
 * Resolve the authorized access level and version for a single feature given
 * a profile + role combination.  Returns null when no matching authorization
 * exists (callers use "Disabled" as the confirmed legacy fallback).
 */
function resolveFeatureAuth(
  feature: SlcFeature,
  profileId: number,
  roleId: number,
  authorizations: SlcProfileAuthorization[]
): { version: string; accessLevel: string } | null {
  const featureId = feature.id !== undefined ? Number(feature.id) : NaN;
  if (Number.isNaN(featureId)) return null;

  const auth = authorizations.find(
    (a) =>
      a.productProfileId === profileId &&
      a.profileRoleId === roleId &&
      a.featureId === featureId
  );

  if (!auth) return null;

  // Resolve feature version.
  let versionStr = "";
  const featureVersions = feature.featureVersion as
    | (SlcFeatureVersion | string)[]
    | undefined;
  if (featureVersions && auth.featureVersionId) {
    for (const vRef of featureVersions) {
      const fv = resolveRef<SlcFeatureVersion>(vRef);
      if (!fv) continue;
      const fvId = fv.id !== undefined ? Number(fv.id) : NaN;
      if (fvId === auth.featureVersionId) {
        versionStr = fv.featureVersion ?? "";
        break;
      }
    }
  }

  // Resolve access level.
  let accessLevelName = "";
  const accessLevels = feature.accessLevel as
    | (SlcAccessLevel | string)[]
    | undefined;
  if (accessLevels && auth.accessLevelId) {
    for (const alRef of accessLevels) {
      const al = resolveRef<SlcAccessLevel>(alRef);
      if (!al) continue;
      const alId = al.id !== undefined ? Number(al.id) : NaN;
      if (
        alId === auth.accessLevelId ||
        (al.accessLevelId !== undefined &&
          al.accessLevelId === auth.accessLevelId)
      ) {
        accessLevelName = al.accessLevelName ?? "";
        break;
      }
    }
  }

  if (!accessLevelName) return null;

  return { version: formatVersion(versionStr), accessLevel: accessLevelName };
}

/**
 * Build a StandardLicenseFeatureView tree from a raw SlcFeature tree.
 *
 * - Top-level features with a ProfileAuthorization match are included.
 * - Their direct children are always included regardless of authorization:
 *   authorized children show their real access level and version;
 *   unauthorized children show "Disabled" (confirmed legacy behavior).
 * - Guards against cycles using a visited Set of @id / id keys.
 */
function buildFeatureTree(
  refs: (SlcFeature | string)[] | undefined,
  profileId: number,
  roleId: number,
  authorizations: SlcProfileAuthorization[],
  visited: Set<string>,
  /** true = include regardless of auth (child node) */
  includeAll: boolean
): StandardLicenseFeatureView[] {
  if (!refs) return [];
  const out: StandardLicenseFeatureView[] = [];

  for (const ref of refs) {
    const feature = resolveRef<SlcFeature>(ref);
    if (!feature) continue;

    const key = feature["@id"] ?? String(feature.id ?? "");
    if (key && visited.has(key)) continue;
    if (key) visited.add(key);

    const auth = resolveFeatureAuth(feature, profileId, roleId, authorizations);

    if (!includeAll && !auth) {
      // Top-level feature not authorized — skip it entirely.
      continue;
    }

    // Resolve children one level deep (always included, may be "Disabled").
    const childVisited = new Set(visited);
    const children = buildFeatureTree(
      feature.children as (SlcFeature | string)[] | undefined,
      profileId,
      roleId,
      authorizations,
      childVisited,
      true // include all children regardless of auth
    );

    out.push({
      id: String(feature.id ?? key),
      name: feature.name ?? "",
      version: auth?.version ?? "",
      accessLevel: auth?.accessLevel ?? "Disabled",
      children,
    });
  }

  return out;
}

/** Resolve System User fields from the lightweight /slconfig response. */
function resolveSystemUser(raw: SlcRawLite): {
  systemUserId: number | null;
  systemUserName: string | null;
  systemUserRoleName: string | null;
  systemUserEnabled: boolean | null;
} {
  const su = resolveRef<SlcSystemUser>(
    raw.systemUser as SlcSystemUser | string | null | undefined
  );
  if (!su) {
    return {
      systemUserId: null,
      systemUserName: null,
      systemUserRoleName: null,
      systemUserEnabled: null,
    };
  }
  const role = resolveRef<SlcSystemUserRole>(
    su.systemUserRole as SlcSystemUserRole | string | null | undefined
  );
  return {
    systemUserId: su.id ?? null,
    systemUserName: su.userName ?? null,
    systemUserRoleName: role?.name ?? null,
    systemUserEnabled: su.enabled ?? null,
  };
}

/**
 * Map a single lightweight StandardLicenseConfig (SlcRawLite) to the page
 * view model.
 *
 * The lightweight /slconfig response carries productProfile and profileRole
 * as { id, name } (plus value for the role). Features and
 * profileAuthorizations are lifted to the top level instead of being nested
 * inside a complete ProductProfile entity graph.
 */
function mapToView(raw: SlcRawLite): StandardLicenseConfigView | null {
  const profile = raw.productProfile;
  const role = raw.profileRole;

  if (!profile || profile.id == null) return null;

  const profileId = profile.id;
  const roleId = role?.id ?? 0;

  // ProfileAuthorizations now live at the top level of the lightweight response.
  const profileAuthorizations: SlcProfileAuthorization[] =
    Array.isArray(raw.profileAuthorizations)
      ? raw.profileAuthorizations
      : [];

  // Features now live at the top level of the lightweight response.
  const features = buildFeatureTree(
    raw.features as (SlcFeature | string)[] | undefined,
    profileId,
    roleId,
    profileAuthorizations,
    new Set<string>(),
    false // top-level: only authorized features
  );

  // Extract customer id for matching against GET /customer — read numeric id only.
  const rawCustomer = raw.customer;
  const customerId: number | null =
    rawCustomer !== null &&
    rawCustomer !== undefined &&
    typeof rawCustomer === "object" &&
    typeof (rawCustomer as { id?: number }).id === "number"
      ? (rawCustomer as { id: number }).id
      : null;

  const { systemUserId, systemUserName, systemUserRoleName, systemUserEnabled } =
    resolveSystemUser(raw);

  return {
    id: raw.id,
    versionId: raw.versionId ?? 0,
    enabled: raw.enabled ?? true,
    productProfileId: profileId,
    productProfileName: profile.name ?? "",
    profileRoleId: roleId,
    profileRoleName: role?.name ?? "",
    numberOfLicenses: raw.numberOfLicenses ?? 0,
    numberOfOccupiedLicenses: raw.numberOfOccupiedLicenses ?? 0,
    maintenanceDate: raw.maintenanceDate ?? null,
    expirationDate: raw.expirationDate ?? null,
    isCustomerConfig: raw.isCustomerConfig ?? false,
    customerId,
    systemUserId,
    systemUserName,
    systemUserRoleName,
    systemUserEnabled,
    features,
  };
}

// ─── Query hook ───────────────────────────────────────────────────────────────

export const STANDARD_LICENSE_CONFIGURATIONS_QUERY_KEY = [
  "standard-license-configurations",
] as const;

/** Separate key for the un-mapped raw array used by the PUT /slconfig payload builder. */
export const STANDARD_LICENSE_CONFIGURATIONS_RAW_QUERY_KEY = [
  "standard-license-configurations-raw",
] as const;

export function useStandardLicenseConfigurations() {
  return useQuery({
    queryKey: STANDARD_LICENSE_CONFIGURATIONS_QUERY_KEY,

    queryFn: async (): Promise<StandardLicenseConfigView[]> => {
      const raw = await standardLicenseConfigurationsApi.getAll();
      return raw
        .map(mapToView)
        .filter((v): v is StandardLicenseConfigView => v !== null);
    },

    // The /slconfig graph may contain circular @id structures after resolution.
    // Disable React Query's structural sharing to avoid stack overflows.
    structuralSharing: false,

    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

/**
 * Returns the raw, un-mapped GET /slconfig array (lightweight).
 *
 * Used by mutation payload builders to forward existing configuration records.
 * The response carries lightweight productProfile/profileRole — mutation
 * payloads that need full nested objects load them from GET /profiles.
 *
 * The fetch is shared with the mapped hook — React Query deduplicates network
 * requests when both are mounted at the same time.
 */
export function useRawStandardLicenseConfigurations() {
  return useQuery({
    queryKey: STANDARD_LICENSE_CONFIGURATIONS_RAW_QUERY_KEY,

    queryFn: (): Promise<SlcRawLite[]> => standardLicenseConfigurationsApi.getAll(),

    structuralSharing: false,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
