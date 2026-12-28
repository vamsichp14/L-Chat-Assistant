import { License } from "@/models/usermodel";
import { apiClient } from "./apiConfig";
import { serializeJacksonIdentity } from "./serializeJacksonIdentity";

// ─────────────────────────────────────────────────────────────────────────────
// Spring Page envelope — identical to licenseRequests.ts; duplicated here so
// the licenses service has no cross-domain import dependency.
// ─────────────────────────────────────────────────────────────────────────────
export interface SpringPage<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  numberOfElements: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Legacy Jackson-identity entity shapes
//
// The Spring backend serialises the object graph with @JsonIdentityInfo
// (ObjectIdGenerators.IntSequenceGenerator). The FIRST occurrence of each
// object is written in full with an "@id" string key. Every subsequent
// reference to the same object is replaced by that "@id" string alone.
// All fields are optional / nullable to survive partial or back-reference
// responses.
// ─────────────────────────────────────────────────────────────────────────────
export interface LegacyLicenseUser {
  "@id"?: string;
  id?: number;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  company?: string | null;
}

export interface LegacyHardwareId {
  "@id"?: string;
  id?: number;
  hardwareIdString?: string | null;
  hardwareId?: string | null;
}

export interface LegacyProductProfile {
  "@id"?: string;
  id?: number;
  name?: string | null;
}

export interface LegacyExpiringLicense {
  "@id"?: string;
  id: number;
  expirationDate?: string | null;
  maintenanceDate?: string | null;
  enabled?: boolean;
  user?: LegacyLicenseUser | string | null;
  hardwareId?: LegacyHardwareId | string | null;
  productProfile?: LegacyProductProfile | string | null;
  profileRole?: Record<string, unknown> | string | null;
  createdDate?: string | null;
  modifiedDate?: string | null;
}

// A content array entry is either a full object or a back-reference string.
export type LegacyLicenseContentItem = LegacyExpiringLicense | string;

// ─────────────────────────────────────────────────────────────────────────────
// Normalised UI projection — what the hook and component consume.
// ─────────────────────────────────────────────────────────────────────────────
export interface ExpiringLicensePageItem {
  id: number;
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  profile: string;
  hardwareId: string;
  expirationDate: string | null;
  maintenanceDate: string | null;
  enabled: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Spring Page type guard
//
// Used to validate the raw API response before passing it to the mapper.
// Throws a descriptive error instead of crashing with a vague .map() exception.
// ─────────────────────────────────────────────────────────────────────────────
const isSpringPage = <T>(value: unknown): value is SpringPage<T> => {
  if (value === null || typeof value !== "object") return false;
  return Array.isArray((value as { content?: unknown }).content);
};

// ─────────────────────────────────────────────────────────────────────────────
// Jackson Identity Registry
//
// Walks the full response graph once (DFS), registers every object that
// carries an "@id" key, then resolves subsequent back-reference strings via
// that registry.  A WeakSet prevents re-entering the same object node if the
// graph contains cycles.
// ─────────────────────────────────────────────────────────────────────────────
type IdentityObject = Record<string, unknown>;

const buildIdentityRegistry = (
  value: unknown,
  registry = new Map<string, IdentityObject>(),
  visited = new WeakSet<object>()
): Map<string, IdentityObject> => {
  if (value === null || typeof value !== "object" || visited.has(value as object)) {
    return registry;
  }

  visited.add(value as object);

  if (Array.isArray(value)) {
    for (const item of value) {
      buildIdentityRegistry(item, registry, visited);
    }
    return registry;
  }

  const obj = value as IdentityObject;
  const identity = obj["@id"];
  if (typeof identity === "string") {
    registry.set(identity, obj);
  }

  for (const nested of Object.values(obj)) {
    buildIdentityRegistry(nested, registry, visited);
  }

  return registry;
};

const resolveIdentityObject = <T>(
  value: T | string | null | undefined,
  registry: Map<string, IdentityObject>
): T | null => {
  if (value !== null && typeof value === "object") return value as T;
  if (typeof value === "string") return (registry.get(value) as T) ?? null;
  return null;
};

// ─────────────────────────────────────────────────────────────────────────────
// Page Adapter
//
// Converts the raw Jackson-serialised Spring Page into the clean
// ExpiringLicensePageItem projection consumed by the UI.
// ─────────────────────────────────────────────────────────────────────────────
export const mapLegacyExpiringLicensePage = (
  page: SpringPage<LegacyLicenseContentItem>
): SpringPage<ExpiringLicensePageItem> => {
  const registry = buildIdentityRegistry(page);

  const sourceContent = Array.isArray(page?.content) ? page.content : [];

  const content = sourceContent
    .map((contentItem): ExpiringLicensePageItem | null => {
      const raw =
        typeof contentItem === "string"
          ? registry.get(contentItem)
          : contentItem;

      if (!raw || typeof (raw as LegacyExpiringLicense).id !== "number") {
        return null;
      }

      const license = raw as LegacyExpiringLicense;
      const user = resolveIdentityObject<LegacyLicenseUser>(license.user, registry);
      const hw = resolveIdentityObject<LegacyHardwareId>(license.hardwareId, registry);
      const profile = resolveIdentityObject<LegacyProductProfile>(license.productProfile, registry);

      return {
        id: license.id,
        firstName: user?.firstName?.trim() ?? "",
        lastName: user?.lastName?.trim() ?? "",
        email: user?.email?.trim() ?? "",
        company: user?.company?.trim() ?? "",
        profile: profile?.name?.trim() ?? "Unknown profile",
        hardwareId:
          hw?.hardwareIdString?.trim() ?? hw?.hardwareId?.trim() ?? "",
        expirationDate: license.expirationDate ?? null,
        maintenanceDate: license.maintenanceDate ?? null,
        enabled: license.enabled ?? false,
      } satisfies ExpiringLicensePageItem;
    })
    .filter((item): item is ExpiringLicensePageItem => item !== null);

  return { ...page, content, numberOfElements: content.length };
};

// ─────────────────────────────────────────────────────────────────────────────
// Date formatter
//
// The legacy endpoint path uses "MMMM d, yyyy" (e.g. "October 2, 2026").
// ISO 8601 timestamps are NOT accepted by the backend route matcher.
// Exported so the hook can normalise the cutoff for the React Query key
// without re-importing Intl independently.
// ─────────────────────────────────────────────────────────────────────────────
export const formatLegacyLicenseCutoffDate = (value: string | Date): string => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error("A valid license cutoff date is required.");
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

// ─────────────────────────────────────────────────────────────────────────────
// Raw-string parser
//
// Handles normal JSON, BOM-prefixed JSON, and double-serialized JSON (a string
// whose value is itself a JSON string). Attempts parsing at most twice so it
// does not loop on unrelated strings. Strips the UTF-8 BOM (\uFEFF) before
// each attempt.
// ─────────────────────────────────────────────────────────────────────────────
const parseExpiringResponse = (value: unknown): unknown => {
  let current = value;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (typeof current !== "string") return current;

    const normalized = current.replace(/^\uFEFF/, "").trim();

    if (
      !normalized.startsWith("{") &&
      !normalized.startsWith("[") &&
      !normalized.startsWith('"')
    ) {
      return current;
    }

    try {
      current = JSON.parse(normalized) as unknown;
    } catch {
      throw new Error(
        "The Expiring Licenses API returned invalid JSON."
      );
    }
  }

  return current;
};

// ─────────────────────────────────────────────────────────────────────────────
// Endpoint params contract
// ─────────────────────────────────────────────────────────────────────────────
export interface GetExpiringLicensesParams {
  filterType: "expiration" | "maintenance";
  cutoffDate: string | Date;
  systemUserId: number;
  page: number;
  size: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// licensesApi
// ─────────────────────────────────────────────────────────────────────────────
export const licensesApi = {
  getAll: async (filters?: {
    profileId?: string;
    status?: string;
    hardwareId?: string;
    userId?: number;
    sortBy?: "expiration" | "maintenance";
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const params = new URLSearchParams();
    if (filters?.profileId) params.append("profileId", filters.profileId);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.hardwareId) params.append("hardwareId", filters.hardwareId);
    if (filters?.userId) params.append("userId", filters.userId.toString());
    if (filters?.sortBy) params.append("sortBy", filters.sortBy);
    if (filters?.search) params.append("search", filters.search);
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());

    const response = await apiClient.get<License[]>(
      `/licenses?${params.toString()}`
    );
    return response.data;
  },

  getById: async (userId: number, licenseId: string) => {
    const response = await apiClient.get<License>(
      `/users/${userId}/licenses/${licenseId}`
    );
    return response.data;
  },

  create: async (userId: number, license: Omit<License, "id">) => {
    const response = await apiClient.post<License>(
      `/users/${userId}/licenses`,
      serializeJacksonIdentity(license)
    );
    return response.data;
  },

  update: async (
    userId: number,
    licenseId: string,
    license: Partial<License>
  ) => {
    const response = await apiClient.put<License>(
      `/users/${userId}/licenses/${licenseId}`,
      serializeJacksonIdentity(license)
    );
    return response.data;
  },

  delete: async (userId: number, licenseId: number) => {
    await apiClient.delete(`/users/${userId}/licenses/${licenseId}`);
  },

  // ── GET /license/{mode}/{cutoffDate}/{systemUserId} ───────────────────────
  //
  // Legacy endpoint route pattern:
  //   mode "e" → expiration date filter
  //   mode "m" → maintenance date filter
  //   cutoffDate → "MMMM d, yyyy" (e.g. "October 2, 2026"), URL-encoded
  //   systemUserId → numeric LIMAS System User id
  //
  // Pagination is applied server-side via PageRequest.of(page, size).
  // No sort, search, or filterType query params are supported by the backend —
  // those concerns are handled entirely client-side after the fetch.
  //
  // The exclusive date comparison on the backend means licenses whose date
  // falls exactly at midnight of the cutoff are NOT returned.
  getExpiring: async (
    params: GetExpiringLicensesParams
  ): Promise<SpringPage<ExpiringLicensePageItem>> => {
    if (!Number.isInteger(params.systemUserId) || params.systemUserId <= 0) {
      throw new Error("A valid LIMAS System User ID is required.");
    }
    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The page number is invalid.");
    }
    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The page size is invalid.");
    }

    const mode = params.filterType === "maintenance" ? "m" : "e";
    const encodedDate = encodeURIComponent(
      formatLegacyLicenseCutoffDate(params.cutoffDate)
    );

    const response = await apiClient.get<SpringPage<LegacyLicenseContentItem>>(
      `/license/${mode}/${encodedDate}/${params.systemUserId}`,
      { params: { page: params.page, size: params.size } }
    );

    // Temporary diagnostic — remove after confirming contentIsArray: true
    const responseValue: unknown = response.data;
    console.log("[ExpiringLicenses] Axios response inspection:", {
      requestUrl: response.config.url,
      responseDataType: typeof responseValue,
      responseDataLength:
        typeof responseValue === "string" ? responseValue.length : null,
      responseDataStart:
        typeof responseValue === "string" ? responseValue.slice(0, 150) : null,
      responseDataKeys:
        responseValue !== null && typeof responseValue === "object"
          ? Object.keys(responseValue)
          : [],
      hasContent:
        responseValue !== null &&
        typeof responseValue === "object" &&
        "content" in responseValue,
      contentIsArray:
        responseValue !== null &&
        typeof responseValue === "object" &&
        Array.isArray((responseValue as { content?: unknown }).content),
    });

    const parsedData: unknown = parseExpiringResponse(responseValue);

    // The backend returns an empty 200 OK body (empty string) when the
    // System User has no groups assigned. Treat this as a valid empty page
    // rather than an error — the dashboard will show the empty state instead
    // of "Unable to load this section".
    //
    // Known limitation: System User 6473 currently has groups.size() = 0.
    // Group-scoped expiration and maintenance endpoints cannot return License
    // records for accounts with no group membership.
    if (
      typeof parsedData === "string" &&
      parsedData.trim() === ""
    ) {
      return {
        content: [],
        totalElements: 0,
        totalPages: 0,
        last: true,
        size: params.size,
        number: params.page,
        numberOfElements: 0,
      };
    }

    if (!isSpringPage<LegacyLicenseContentItem>(parsedData)) {
      throw new Error(
        `The Expiring Licenses API returned an invalid page response. Received: ${
          Array.isArray(parsedData) ? "array" : typeof parsedData
        }.`
      );
    }

    return mapLegacyExpiringLicensePage(parsedData);
  },

  sendLicenseFileByEmail: async (email: string): Promise<void> => {
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      throw new Error("A valid License User email is required.");
    }

    await apiClient.get(
      `/license/enc/i/${encodeURIComponent(normalizedEmail)}/send`
    );
  },

  getLicenseFile: async (email: string): Promise<string> => {
    const encoded = encodeURIComponent(email.trim());
    const response = await apiClient.get<{ license: string }>(
      `/license/enc/i/${encoded}`
    );
    const license = response.data?.license;
    if (typeof license !== "string" || license.trim() === "") {
      throw new Error("The license file response was empty or invalid.");
    }
    return license;
  },

  getAesEncryptedLicenseFile: async (email: string): Promise<string> => {
    const encoded = encodeURIComponent(email.trim());
    // Raw body is returned as-is so the downloaded file matches the response: {"license":"..."}
    const response = await apiClient.get<string>(`/license/i/${encoded}`, {
      responseType: "text",
      transformResponse: [(data: unknown) => data],
    });
    const body = typeof response.data === "string" ? response.data : "";
    let license: unknown;
    try {
      license = (JSON.parse(body) as { license?: unknown })?.license;
    } catch {
      license = undefined;
    }
    if (typeof license !== "string" || license.trim() === "") {
      throw new Error("The AES encrypted license response was empty or invalid.");
    }
    return body;
  },
};
