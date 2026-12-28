import { useQuery } from "@tanstack/react-query";

import {
  serverLicensesApi,
  type CustomerConfigRaw,
  type CustomerConfigGroupRaw,
  type StandardLicenseConfigRaw,
  type FloatingLicenseConfigRaw,
  type CustomerConfigProfileRaw,
  type CustomerConfigRoleRaw,
} from "@/services/api/serverLicenses";

// Re-export so callers can use the raw type without reaching into the service.
export type { CustomerConfigRaw } from "@/services/api/serverLicenses";

// ─── View model ───────────────────────────────────────────────────────────────
// Narrow, non-circular types for the Server Licensing read-only page.
// No Jackson @id, no parent back-references, no customerLicense.

export type ServerType = "Standard" | "Full License" | "Hybrid";
export type LicenseKind = "standard" | "floating";

export interface ServerLicenseGroupView {
  id: number;
  name: string;
}

export interface ServerLicenseConfigView {
  /**
   * Stable composite key: prevents duplicate cards when Standard and Floating
   * IDs overlap across Customer Configurations.
   *
   * Format: `cust:{customerId}:{kind}:{configId}:grp:{groupId}`
   * Standard configs use groupId = 0 (no group).
   */
  key: string;
  id: number;
  groupId: number | null;
  kind: LicenseKind;
  productProfile: string;
  profileRole: string;
  /**
   * Numeric ProductProfile id — retained for the Edit Standard License payload
   * builder so it can resolve the complete ProductProfile from already-loaded
   * profile data without an extra API call. null when the raw field is a
   * Jackson string reference that could not be resolved.
   */
  productProfileId: number | null;
  /**
   * Numeric ProfileRole id — same purpose as productProfileId.
   */
  profileRoleId: number | null;
  numberOfLicenses: number;
  numberOfOccupiedLicenses: number;
  maxCheckoutTimeInHours: number | null;
  availableForCheckout: boolean | null;
  maintenanceDate: string | null;
  expirationDate: string | null;
}

export interface ServerLicenseCustomerView {
  id: number;
  uuid: string | null;
  name: string;
  serverType: ServerType;
  hardwareId: string | null;
  /**
   * Retained for the future System User lookup phase (GET /sysusers/i/{id}).
   * Not displayed in Phase 2A — the System User field shows "Not assigned".
   */
  systemUserId: number | null;
  groups: ServerLicenseGroupView[];
  licenses: ServerLicenseConfigView[];
}

// ─── Query key ────────────────────────────────────────────────────────────────

/**
 * Single cache key for the GET /cust network request.
 *
 * Both useServerLicenses() and useRawServerLicenses() share this key so only
 * one GET /cust request is ever in flight. useServerLicenses() applies a
 * `select` transform to produce the view-model array; useRawServerLicenses()
 * returns the raw array unchanged.
 *
 * All mutation hooks that call invalidateQueries / setQueryData on this key
 * work unchanged — the view-model derivation is re-computed automatically by
 * React Query's select mechanism whenever the raw cache entry changes.
 *
 * SERVER_LICENSES_QUERY_KEY is kept as an alias so existing mutation hooks
 * that import and use it do not need to change.
 */
export const SERVER_LICENSES_RAW_QUERY_KEY = [
  "server-license-customers-raw",
] as const;

/** Alias for SERVER_LICENSES_RAW_QUERY_KEY — kept for backwards compatibility
 *  with mutation hooks that invalidate / setQueryData on this key. */
export const SERVER_LICENSES_QUERY_KEY = SERVER_LICENSES_RAW_QUERY_KEY;

// ─── Mapping helpers ──────────────────────────────────────────────────────────

/**
 * Derive the Server Type display string from the three backend boolean flags.
 * Mirrors the verified legacy rule in serverLicensingCtrl.js:151–157.
 *
 *   isFullLicense → "Full License"
 *   isHybrid      → "Hybrid"
 *   otherwise     → "Standard"
 */
function deriveServerType(raw: CustomerConfigRaw): ServerType {
  if (raw.isFullLicense === true) return "Full License";
  if (raw.isHybrid === true) return "Hybrid";
  return "Standard";
}

/**
 * Safely extract the display name from a productProfile or profileRole field.
 *
 * After Jackson resolution the field is an object; before resolution (or if
 * the interceptor did not complete for some reference) it may be a string @id
 * or null. Returns an empty string rather than "[object Object]" or the raw
 * reference string.
 */
function resolveDisplayName(
  ref: CustomerConfigProfileRaw | CustomerConfigRoleRaw | string | null | undefined
): string {
  if (!ref) return "";
  if (typeof ref === "string") return ""; // unresolved Jackson ref — do not display
  return ref.name ?? "";
}

/**
 * Safely extract the numeric id from a productProfile or profileRole field.
 * Returns null when the field is a string @id reference (unresolved) or null.
 */
function resolveId(
  ref: CustomerConfigProfileRaw | CustomerConfigRoleRaw | string | null | undefined
): number | null {
  if (!ref || typeof ref === "string") return null;
  const id = ref.id;
  return typeof id === "number" && id > 0 ? id : null;
}

/**
 * Map a single StandardLicenseConfig record embedded in a CustomerConfig.
 *
 * kind is always "standard".
 * groupId is always null — standard configs are not group-scoped.
 * Source: customer.standardLicenseConfigs (never GET /slconfig).
 */
function mapStandardConfig(
  raw: StandardLicenseConfigRaw,
  customerId: number
): ServerLicenseConfigView {
  return {
    key: `cust:${customerId}:standard:${raw.id}:grp:0`,
    id: raw.id,
    groupId: null,
    kind: "standard",
    productProfile: resolveDisplayName(raw.productProfile),
    profileRole: resolveDisplayName(raw.profileRole),
    productProfileId: resolveId(raw.productProfile),
    profileRoleId: resolveId(raw.profileRole),
    numberOfLicenses: raw.numberOfLicenses ?? 0,
    numberOfOccupiedLicenses: raw.numberOfOccupiedLicenses ?? 0,
    maxCheckoutTimeInHours: null,
    availableForCheckout: null,
    maintenanceDate: raw.maintenanceDate ?? null,
    expirationDate: raw.expirationDate ?? null,
  };
}

/**
 * Map a single FloatingLicenseConfig record from within a UserGroup.
 *
 * kind is always "floating".
 * groupId is taken from the parent group — the authoritative source.
 * Source: customer.userGroups[].floatingLicenseConfigs (never GET /slconfig).
 */
function mapFloatingConfig(
  raw: FloatingLicenseConfigRaw,
  customerId: number,
  groupId: number
): ServerLicenseConfigView {
  return {
    key: `cust:${customerId}:floating:${raw.id}:grp:${groupId}`,
    id: raw.id,
    groupId,
    kind: "floating",
    productProfile: resolveDisplayName(raw.productProfile),
    profileRole: resolveDisplayName(raw.profileRole),
    productProfileId: null,
    profileRoleId: null,
    numberOfLicenses: raw.numberOfLicenses ?? 0,
    numberOfOccupiedLicenses: raw.numberOfOccupiedLicenses ?? 0,
    maxCheckoutTimeInHours: raw.maxCheckoutTimeInHours ?? null,
    availableForCheckout: raw.availableForCheckout ?? null,
    maintenanceDate: raw.maintenanceDate ?? null,
    expirationDate: raw.expirationDate ?? null,
  };
}

/**
 * Map a single CustomerConfig raw record into a ServerLicenseCustomerView.
 *
 * Groups:    from customer.userGroups only.
 * Standard:  from customer.standardLicenseConfigs only.
 * Floating:  from customer.userGroups[].floatingLicenseConfigs only.
 *
 * customerLicense is never read, mapped, or forwarded.
 * Duplicate config keys are prevented by the composite key format.
 */
function mapCustomerConfig(raw: CustomerConfigRaw): ServerLicenseCustomerView {
  const customerId = raw.id;

  // ── Groups ──────────────────────────────────────────────────────────────────
  const rawGroups: CustomerConfigGroupRaw[] = Array.isArray(raw.userGroups)
    ? raw.userGroups.filter(
        (g): g is CustomerConfigGroupRaw =>
          g !== null &&
          typeof g === "object" &&
          typeof g.id === "number"
      )
    : [];

  // Deduplicate by numeric id in case the Jackson resolver produced duplicates.
  const seenGroupIds = new Set<number>();
  const groups: ServerLicenseGroupView[] = [];
  for (const g of rawGroups) {
    if (seenGroupIds.has(g.id)) continue;
    seenGroupIds.add(g.id);
    groups.push({
      id: g.id,
      name: g.name ?? "",
    });
  }

  // ── Standard license configurations ─────────────────────────────────────────
  const standardLicenses: ServerLicenseConfigView[] = Array.isArray(
    raw.standardLicenseConfigs
  )
    ? raw.standardLicenseConfigs
        .filter(
          (s): s is StandardLicenseConfigRaw =>
            s !== null && typeof s === "object" && typeof s.id === "number"
        )
        .map((s) => mapStandardConfig(s, customerId))
    : [];

  // ── Floating license configurations ─────────────────────────────────────────
  // Collected only from group.floatingLicenseConfigs — not from anywhere else.
  const floatingLicenses: ServerLicenseConfigView[] = [];
  for (const g of rawGroups) {
    if (!Array.isArray(g.floatingLicenseConfigs)) continue;
    for (const f of g.floatingLicenseConfigs) {
      if (f === null || typeof f !== "object" || typeof f.id !== "number") continue;
      floatingLicenses.push(mapFloatingConfig(f as FloatingLicenseConfigRaw, customerId, g.id));
    }
  }

  return {
    id: customerId,
    uuid: raw.uuid ?? null,
    name: raw.name ?? "",
    serverType: deriveServerType(raw),
    hardwareId: raw.serverHardwareId ?? null,
    systemUserId: raw.systemUserId ?? null,
    groups,
    licenses: [...standardLicenses, ...floatingLicenses],
  };
}

// ─── Shared query options ──────────────────────────────────────────────────────

/**
 * Common React Query configuration for the GET /cust cache entry.
 *
 * Both useServerLicenses() and useRawServerLicenses() mount this same query
 * (same key, same queryFn). React Query deduplicates the network request: only
 * one GET /cust is ever in flight regardless of how many component instances
 * use either hook simultaneously.
 */
const SERVER_LICENSES_BASE_QUERY = {
  queryKey: SERVER_LICENSES_RAW_QUERY_KEY,
  queryFn: (): Promise<CustomerConfigRaw[]> => serverLicensesApi.getAll(),
  // structuralSharing must remain false: the resolved Jackson graph may
  // contain circular object references (e.g. group → floatingLicenseConfig →
  // group). React Query's default deep-equality walk would overflow the stack.
  structuralSharing: false as const,
  staleTime: 2 * 60 * 1000,
  refetchOnWindowFocus: false,
  retry: 1,
} as const;

// ─── Hooks ────────────────────────────────────────────────────────────────────

/**
 * Returns the complete GET /cust data as a sorted, mapped view-model array.
 *
 * Shares the same React Query cache entry as useRawServerLicenses() — only
 * one GET /cust request is made. The select function maps and sorts the raw
 * array on each cache update without triggering a re-fetch.
 *
 * - Sorted alphabetically by name (verified legacy behavior).
 * - customerLicense is never captured.
 */
export function useServerLicenses() {
  return useQuery({
    ...SERVER_LICENSES_BASE_QUERY,
    select: (raw: CustomerConfigRaw[]): ServerLicenseCustomerView[] => {
      const mapped = raw.map(mapCustomerConfig);
      // Sort alphabetically by name — matches legacy orderBy:'name'.
      mapped.sort((a, b) => a.name.localeCompare(b.name));
      return mapped;
    },
  });
}

/**
 * Returns the raw, un-mapped GET /cust array.
 *
 * Used exclusively by the PUT /cust payload builder so that
 * standardLicenseConfigs and userGroups are forwarded with their complete
 * field sets (expirationDate, maintenanceDate, productProfile, etc.) rather
 * than reduced to { id } references that strip data the backend needs to
 * regenerate customerLicense.
 *
 * Shares the same React Query cache entry as useServerLicenses() — no
 * additional GET /cust request is made when both hooks are mounted.
 */
export function useRawServerLicenses() {
  return useQuery(SERVER_LICENSES_BASE_QUERY);
}
