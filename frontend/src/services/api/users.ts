import axios from "axios";
import {
  CreateLicenseUserRequest,
  GdprConsentStatusName,
  HardwareIdRequest,
  LicenseAssignmentRequest,
  UpdateLicenseUserRequest,
  User,
} from "@/models/usermodel";
import { LicenseRequestApiResponse } from "./licenseRequests";
import { apiClient } from "./apiConfig";
import { serializeJacksonIdentity } from "./serializeJacksonIdentity";

export type UsersQueryFilters = {
  groupId?: string;
  groupIds?: string[];
  hardwareId?: string;
  profileId?: string;
  roleId?: string;
  search?: string;
  expirationDate?: string;
  maintenanceDate?: string;
  page?: number;
  size?: number;
};

const buildPaginationParams = (page?: number, size?: number) => {
  const params = new URLSearchParams();

  if (typeof page === "number") {
    params.append("page", page.toString());
  }

  if (typeof size === "number") {
    params.append("size", size.toString());
  }

  return params;
};

const buildFilteredUserParams = (
  filters?: UsersQueryFilters & { page: number; size: number }
) => {
  const params = new URLSearchParams();

  if (!filters) {
    return params;
  }

  params.append("page", filters.page.toString());
  params.append("size", filters.size.toString());

  const uniqueGroupIds = Array.from(
    new Set(
      (filters.groupIds && filters.groupIds.length > 0
        ? filters.groupIds
        : filters.groupId
        ? [filters.groupId]
        : []
      ).filter((id) => !!id)
    )
  );

  const numericGroupIds = uniqueGroupIds
    .map((id) => Number(id))
    .filter((id) => !Number.isNaN(id));

  if (numericGroupIds.length > 0) {
    params.append("groupids", numericGroupIds.join(","));
  } else {
    // Backend expects the parameter to be present, even when no specific groups are targeted.
    params.append("groupids", "0");
  }

  // userState: 0 => ALL, 1 => ENABLED_ONLY, 2 => DISABLED_ONLY (per backend enum)
  params.append("userState", "0");

  const baseFilterFields: Record<string, string> = {
    company: "",
    contact: "",
    deliveryNote: "",
    eMail: "",
    expirationDate: filters?.expirationDate ?? "",
    firstName: "",
    lastName: "",
    locale: "",
    maintenanceDate: filters?.maintenanceDate ?? "",
    productProfileIds: filters.profileId ?? "",
    hardwareIds: filters.hardwareId ?? "",
  };

  const searchTerm = filters.search?.trim();
  if (searchTerm) {
    const isEmail = searchTerm.includes("@") && /\S+@\S+\.\S+/.test(searchTerm);

    if (isEmail) {
      baseFilterFields.eMail = searchTerm;
    } else {
      const parts = searchTerm.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        baseFilterFields.firstName = parts[0];
        baseFilterFields.lastName = parts.slice(1).join(" ");
      } else if (parts.length === 1) {
        baseFilterFields.firstName = parts[0];
      }
    }
  }

  Object.entries(baseFilterFields).forEach(([key, value]) => {
    params.append(key, value);
  });

  return params;
};

const shouldUseFilteredUsersEndpoint = (filters?: UsersQueryFilters & { isUnrestricted?: boolean }) => {
  const hasGroupId = !!filters?.groupId && filters.groupId !== "all";
  const hasAdditionalGroupIds =
    Array.isArray(filters?.groupIds) && filters.groupIds.length > 0;
  const hasSearch =
    typeof filters?.search === "string" && filters.search.trim().length > 0;
  const isUnrestricted = (filters as any)?.isUnrestricted === true;

  return hasGroupId || hasAdditionalGroupIds || hasSearch || isUnrestricted;
};

export interface SpringUsersPage {
  // content is the raw Spring Page<User> entity list — full User objects with
  // nested License, Group, HardwareId, and GdprConsent graphs as returned by
  // the JPA-backed /users/f endpoint.
  users: User[];
  first: boolean;
  last: boolean;
  number: number;
  numberOfElements: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/**
 * GET /limas/api/users/f — returns a paginated, filtered, raw Spring Page
 * of User entities.
 *
 * The response is a Spring Page<User> envelope. No lightweight DTO is applied
 * in this comparison phase — the full User entity graph is returned by the
 * backend and passed through as-is.
 */
const fetchUsersPage = async (
  filters: UsersQueryFilters | undefined,
  page: number,
  pageSize: number
): Promise<SpringUsersPage> => {
  if (shouldUseFilteredUsersEndpoint(filters)) {
    const params = buildFilteredUserParams({
      ...(filters ?? {}),
      page,
      size: pageSize,
    });
    const queryString = params.toString();
    const response = await apiClient.get<{
      content?: User[];
      first?: boolean;
      last?: boolean;
      number?: number;
      numberOfElements?: number;
      size?: number;
      totalElements?: number;
      totalPages?: number;
    }>(`/users/f?${queryString}`);
    const users = (Array.isArray(response.data?.content)
      ? response.data.content
      : []) as User[];
    return {
      users,
      first: response.data?.first ?? (page === 0),
      last:
        typeof response.data?.last === "boolean"
          ? response.data.last
          : users.length < pageSize,
      number: response.data?.number ?? page,
      numberOfElements: response.data?.numberOfElements ?? users.length,
      size: response.data?.size ?? pageSize,
      totalElements: response.data?.totalElements ?? users.length,
      totalPages: response.data?.totalPages ?? 1,
    };
  }

  throw new Error(
    "fetchUsersPage cannot be called without filter/group/search parameters. " +
    "Pass at least one of: groupId, groupIds, or search in filters."
  );
};

/**
 * Recursively removes all response-generated  "@id"  properties before
 * sending the payload to the backend, so the Jackson deserializer does
 * not reject the request. Real numeric id properties are left intact.
 */
export function stripResponseIdentity(value: unknown): unknown {
  return stripIdentity(value, new Set<object>());
}

// resolveJacksonIdentity turns @id references into real object links, so the
// response graph is circular (e.g. license.user -> user -> licenses). Walking
// it naively overflows the stack, so a link back to an object that is still
// being copied (an ancestor) is dropped; the backend resolves such
// back-references from the owning object's position.
function stripIdentity(value: unknown, ancestors: Set<object>): unknown {
  if (value === null || typeof value !== "object") {
    return value;
  }
  if (ancestors.has(value)) {
    return undefined;
  }
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      return value.map((item) => stripIdentity(item, ancestors));
    }
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (key === "@id") continue;
      const stripped = stripIdentity(val, ancestors);
      if (stripped !== undefined) result[key] = stripped;
    }
    return result;
  } finally {
    ancestors.delete(value);
  }
}

// GET /users/{email} serializes the user's whole license graph and can exceed
// the global 60 s axios timeout for users with many licenses, which surfaced as
// a client-side failure even though the backend later answered 200.
const USER_LOOKUP_TIMEOUT = 300000;

export const usersApi = {
  getAll: async (filters?: UsersQueryFilters) => {
    const page = filters?.page ?? 0;
    const size = filters?.size ?? 50;
    const result = await fetchUsersPage(filters, page, size);

    return result.users;
  },

  getPaginated: async (
    filters?: UsersQueryFilters & { page?: number; size?: number }
  ) => {
    const page = filters?.page ?? 0;
    const pageSize = filters?.size ?? 20;
    const result = await fetchUsersPage(filters, page, pageSize);

    return {
      users: result.users,
      first: result.first,
      last: result.last,
      number: result.number,
      numberOfElements: result.numberOfElements,
      size: result.size,
      totalElements: result.totalElements,
      totalPages: result.totalPages,
    };
  },

  // Legacy alias kept for backward compatibility — returns the same shape as getPaginated.
  getPaginatedLegacy: async (
    filters?: UsersQueryFilters & { page?: number; size?: number }
  ) => {
    const page = filters?.page ?? 0;
    const pageSize = filters?.size ?? 20;
    const result = await fetchUsersPage(filters, page, pageSize);

    return {
      users: result.users,
      hasNextPage: !result.last,
      nextPage: result.last ? undefined : page + 1,
    };
  },

  getById: async (id: string) => {
    const response = await apiClient.get<User>(`/users/i/${id}`);
    return response.data;
  },

  create: async (user: Omit<User, "id">) => {
    const sanitized = stripResponseIdentity(user);
    const response = await apiClient.post<User>("/users", sanitized);
    return response.data;
  },

  update: async (id: number, user: User) => {
    const serialized = serializeJacksonIdentity(user) as Record<string, unknown>;
    const sanitized = stripResponseIdentity(serialized);
    const response = await apiClient.put<User>(
      `/users`,
      sanitized
    );
    return response.data;
  },

  /**
   * Reassigns a single user to another group via PUT /users/updategroup.
   */
  updateGroup: async (userId: number, groupId: number) => {
    await apiClient.put(`/users/updategroup`, {
      group: { id: groupId },
      users: [{ id: userId }],
    });
  },

  /**
   * Focused GDPR Consent update — does not send the full User payload.
   */
  updateGdpr: async (userId: number, status: GdprConsentStatusName, comments: string) => {
    const response = await apiClient.put(`/users/${userId}/gdpr`, {
      status,
      comments,
    });
    return response.data;
  },

  delete: async (id: number | string) => {
    await apiClient.delete(`/users/${id}`);
  },

  getByEmail: async (
    email: string
  ): Promise<User | null> => {
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      throw new Error(
        "Email is required to find a user."
      );
    }

    const encodedEmail = encodeURIComponent(normalizedEmail);

    try {
      const response = await apiClient.get<User>(
        `/users/${encodedEmail}`,
        { timeout: USER_LOOKUP_TIMEOUT }
      );

      return response.data;
    } catch (error: unknown) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 404
      ) {
        return null;
      }

      throw error;
    }
  },

  /**
   * Creates a new LIMAS user from a processed License Request.
   *
   * Use this instead of the generic create() to ensure only the correct
   * license-request DTO shape is accepted. The existing create() signature
   * (Omit<User, "id">) is kept unchanged for existing admin callers.
   *
   * The payload must be built with buildCreateLicenseUserPayload().
   * Errors (400, 401, 403, 409, 500, network) are rethrown — only API 1
   * (getByEmail) treats 404 as a normal outcome.
   */
  createFromLicenseRequest: async (
    payload: CreateLicenseUserRequest
  ): Promise<User> => {
    const response = await apiClient.post<User>("/users", payload);
    return response.data;
  },

  /**
   * Updates an existing LIMAS user as part of the license-request completion
   * workflow (API 3).
   *
   * Sends PUT /users with the merged user identity, hardware IDs, and license
   * assignments. The generic update() method (which accepts the full User type
   * via serializeJacksonIdentity) is left unchanged for existing admin callers.
   *
   * All errors propagate — 400, 401, 403, 404, 409, 500, and network failures.
   */
  updateFromLicenseRequest: async (
    payload: UpdateLicenseUserRequest
  ): Promise<User> => {
    // Guard: detect circular references before Axios serializes the payload.
    // A RangeError here means a nested object still contains a User back-reference.
    try {
      JSON.stringify(payload);
    } catch {
      throw new Error(
        "The License User update payload contains a circular reference."
      );
    }

    const response = await apiClient.put<User>("/users", payload);
    return response.data;
  },

  /**
   * Delete a single License by user ID and license ID.
   * Calls DELETE /limas/api/users/{userId}/licenses/{licenseId}.
   * Returns nothing on success (HTTP 204).
   */
  deleteLicense: async (userId: number, licenseId: number): Promise<void> => {
    await apiClient.delete(`/users/${userId}/licenses/${licenseId}`);
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Payload builder — keep construction outside UI components
// ─────────────────────────────────────────────────────────────────────────────

export interface BuildCreateLicenseUserPayloadOptions {
  request: LicenseRequestApiResponse;
  /** Raw password from the License Request — travels straight to the DTO,
   *  never stored in state, never logged. */
  password: string;
  groupId: number;
  /** Hardware ID strings to associate. Duplicates and blanks are removed. */
  hardwareIdStrings: string[];
}

/**
 * Constructs a validated CreateLicenseUserRequest from License Request data.
 *
 * Throws with a descriptive message when required fields are missing so the
 * caller can surface a validation error before any network request is made.
 */
export function buildCreateLicenseUserPayload(
  options: BuildCreateLicenseUserPayloadOptions
): CreateLicenseUserRequest {
  const { request, password, groupId, hardwareIdStrings } = options;

  const email = request.email?.trim();
  if (!email) {
    throw new Error("License Request is missing a valid email address.");
  }

  const firstName = request.firstName?.trim();
  if (!firstName) {
    throw new Error("License Request is missing a first name.");
  }

  const lastName = request.lastName?.trim();
  if (!lastName) {
    throw new Error("License Request is missing a last name.");
  }

  if (!options.password?.trim()) {
    throw new Error(
      "Password is required to create the license user."
    );
  }

  if (!Number.isFinite(options.groupId) || options.groupId <= 0) {
    throw new Error("A valid User Group is required.");
  }

  const uniqueHardwareIds = Array.from(
    new Set(options.hardwareIdStrings.map((value) => value.trim()).filter(Boolean))
  );

  if (uniqueHardwareIds.length === 0) {
    throw new Error(
      "At least one Hardware ID is required to create the user account."
    );
  }

  // Proceeding with a pending request is the administrator's approval, so a
  // newly created user starts as ACCEPTED. Only an explicit EXEMPTED (2) on the
  // request is preserved; a PENDING (0) or missing status must not carry over.
  const gdprStatus: GdprConsentStatusName =
    request.gdprConsentStatus === 2 ? "EXEMPTED" : "ACCEPTED";

  return {
    userName: request.userName ?? null,
    firstName,
    lastName,
    email,
    company: request.company?.trim() ?? "",
    contact: request.contact?.trim() ?? null,
    local: request.local?.trim() ?? "",
    password,
    enabled: true,
    deliveryNote: null,
    gdprConsent: {
      id: null,
      status: gdprStatus,
    },
    group: {
      id: groupId,
    },
    hardwareIds: uniqueHardwareIds.map((hardwareId) => ({
      id: null,
      hardwareId,
    })),
    licenses: [],
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// API 3 payload builder — PUT /users
// ─────────────────────────────────────────────────────────────────────────────

/** A resolved Profile + Role selection from the UI. */
export interface ProfileAssignment {
  profileId: number;
  roleId: number;
}

export interface BuildUpdateLicenseUserPayloadOptions {
  /** Full User object returned by getByEmail() or createFromLicenseRequest(). */
  user: User;
  /** Hardware ID strings selected in the UI (trimmed, deduplicated here). */
  selectedHardwareIdStrings: string[];
  /** Profile+Role pairs selected in the UI. */
  profileAssignments: ProfileAssignment[];
  groupId: number;
  /** Expiration date as YYYY-MM-DD. */
  expirationDate: string;
  /** Maintenance date as YYYY-MM-DD. */
  maintenanceDate: string;
}

/**
 * Converts a YYYY-MM-DD date string to a UTC midnight timestamp (ms).
 *
 * Validates that the date is real and not in the past. Throws with a
 * descriptive message so the caller can surface the error before any
 * network request is made.
 */
export function toLicenseDateTimestamp(
  dateString: string,
  label: string
): number {
  if (!dateString?.trim()) {
    throw new Error(`${label} is required.`);
  }

  const ts = Date.parse(`${dateString}T00:00:00.000Z`);

  if (!Number.isFinite(ts)) {
    throw new Error(`${label} is not a valid date.`);
  }

  if (ts < Date.now() - 86_400_000) {
    // Allow today — subtract one day worth of ms as tolerance
    throw new Error(`${label} must not be in the past.`);
  }

  return ts;
}

/**
 * Constructs a validated, non-circular UpdateLicenseUserRequest for PUT /users.
 *
 * All nested objects from the GET/POST User response are sanitized:
 *   - securityToken: flattened to { id, versionTime, token } — drops `user` back-ref
 *   - hardwareIds: mapped to { id, hardwareId, details } — drops `"@id"` and `user`
 *   - existing licenses: mapped to flat id-only references — drops `user` back-ref
 *   - new licenses: only { id, hardwareId, productProfile, profileRole, dates }
 *
 * Throws before any network call when required data is missing or inconsistent.
 */
export function buildUpdateLicenseUserPayload(
  options: BuildUpdateLicenseUserPayloadOptions
): UpdateLicenseUserRequest {
  const {
    user,
    selectedHardwareIdStrings,
    profileAssignments,
    groupId,
    expirationDate,
    maintenanceDate,
  } = options;

  if (!Number.isFinite(groupId) || groupId <= 0) {
    throw new Error("A valid User Group is required.");
  }

  if (profileAssignments.length === 0) {
    throw new Error("At least one Profile assignment is required.");
  }

  const expirationTs = toLicenseDateTimestamp(expirationDate, "Expiration date");
  const maintenanceTs = toLicenseDateTimestamp(maintenanceDate, "Maintenance date");

  if (maintenanceTs > expirationTs) {
    throw new Error("Maintenance date must not be later than the expiration date.");
  }

  // ── Hardware IDs ────────────────────────────────────────────────────────────
  const uniqueSelected = Array.from(
    new Set(selectedHardwareIdStrings.map((s) => s.trim()).filter(Boolean))
  );

  if (uniqueSelected.length === 0) {
    throw new Error("At least one Hardware ID must be selected.");
  }

  // Resolve selected strings against the persisted HardwareId objects.
  const userHardwareIds = Array.isArray(user.hardwareIds) ? user.hardwareIds : [];
  const resolvedHardwareIds: HardwareIdRequest[] = uniqueSelected.map((selectedString) => {
    const persisted = userHardwareIds.find(
      (h) => h.hardwareId === selectedString || h.hardwareIdString === selectedString
    );

    if (!persisted) {
      throw new Error(
        `Unable to resolve persisted Hardware ID for "${selectedString}". ` +
        `Refresh the user record and try again.`
      );
    }

    // Flatten: omit "@id" and any user back-reference.
    return {
      id: persisted.id,
      hardwareId: persisted.hardwareId,
      details: persisted.details ?? null,
    };
  });

  // Flatten all existing HardwareIds the same way, then merge (deduplicate by id).
  const existingHwIdSet = new Set(resolvedHardwareIds.map((h) => h.id));
  const existingHardwareIds: HardwareIdRequest[] = userHardwareIds
    .filter((h) => !existingHwIdSet.has(h.id))
    .map((h) => ({
      id: h.id,
      hardwareId: h.hardwareId,
      details: h.details ?? null,
    }));

  const mergedHardwareIds: HardwareIdRequest[] = [
    ...existingHardwareIds,
    ...resolvedHardwareIds,
  ];

  // ── New License assignments ─────────────────────────────────────────────────
  // One record per Hardware ID × Profile pair. No `user` field — UserServiceImpl
  // overwrites it with the persisted User; including it creates a circular ref.
  const newLicenses: LicenseAssignmentRequest[] = [];

  for (const hardwareId of resolvedHardwareIds) {
    for (const assignment of profileAssignments) {
      newLicenses.push({
        id: 0,
        hardwareId: { id: hardwareId.id, hardwareId: hardwareId.hardwareId },
        productProfile: { id: assignment.profileId },
        profileRole: { id: assignment.roleId },
        expirationDate: expirationTs,
        maintenanceDate: maintenanceTs,
        enabled: true,
      });
    }
  }

  // ── Existing License assignments ────────────────────────────────────────────
  // Strip the full nested User object and any Jackson "@id" markers.
  const existingLicenses: LicenseAssignmentRequest[] = (
    Array.isArray(user.licenses) ? user.licenses : []
  ).map((license) => ({
    id: license.id,
    hardwareId: license.hardwareId?.id != null ? { id: license.hardwareId.id } : null,
    productProfile: { id: license.productProfile.id },
    profileRole: license.profileRole?.id != null ? { id: license.profileRole.id } : null,
    expirationDate: license.expirationDate,
    maintenanceDate: license.maintenanceDate,
    enabled: license.enabled,
    createdDate: license.createdDate ?? null,
    modifiedDate: license.modifiedDate ?? null,
  }));

  const mergedLicenses: LicenseAssignmentRequest[] = [
    ...existingLicenses,
    ...newLicenses,
  ];

  // ── SecurityToken ───────────────────────────────────────────────────────────
  // Flatten to omit the `user` back-reference field. Backend reads id + versionTime.
  const securityToken = user.securityToken
    ? {
        id: user.securityToken.id,
        versionTime: user.securityToken.versionTime,
        token: user.securityToken.token,
      }
    : null;

  // ── Final payload ───────────────────────────────────────────────────────────
  // Constructed field-by-field — never spread the full User object, which
  // carries Jackson "@id" markers and nested circular references.
  return {
    id: user.id,
    versionTime: user.versionTime ?? null,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    company: user.company ?? null,
    contact: user.contact ?? null,
    local: user.local ?? null,
    enabled: user.enabled,
    clientId: user.clientId ?? "",
    deliveryNote: user.deliveryNote ?? null,
    // Never log or display — required by UserServiceImpl.update().
    password: user.password,
    securityToken,
    group: { id: groupId },
    hardwareIds: mergedHardwareIds,
    licenses: mergedLicenses,
    // Flatten gdprConsent: strip Jackson "@id" and the `user` back-reference.
    // Backend reads id + status only; the circular ref is what fails JSON.stringify.
    gdprConsent: user.gdprConsent != null
      ? { id: user.gdprConsent.id, status: user.gdprConsent.status ?? null }
      : null,
  };
}
