import { apiClient } from "./apiConfig";
import type { CustomerConfigRaw } from "./serverLicenses";
import type { SystemUser } from "@/models/usermodel";

// ─── Response types ───────────────────────────────────────────────────────────
// These represent the raw JPA entity graph returned by GET /slconfig.
// Jackson @JsonIdentityInfo uses UUID @id references; the global apiClient
// interceptor (resolveJacksonIdentity) resolves bare string references to
// their full objects before this service receives the data.

/** A bare UUID string or a fully resolved object — used for Jackson graph fields. */
export type JacksonRef<T> = T | string;

export interface SlcAccessLevel {
  "@id"?: string;
  id?: number;
  accessLevelName: string;
  accessLevelId?: number;
  featureId?: string;
}

export interface SlcFeatureVersion {
  "@id"?: string;
  id?: string;
  featureVersion: string;
  featureId?: string;
}

export interface SlcFeature {
  "@id"?: string;
  id?: string;
  name: string;
  parent?: JacksonRef<SlcFeature> | null;
  children?: JacksonRef<SlcFeature>[];
  featureVersion?: JacksonRef<SlcFeatureVersion>[];
  accessLevel?: JacksonRef<SlcAccessLevel>[];
}

export interface SlcProfileAuthorization {
  id?: number;
  productProfileId: number;
  profileRoleId: number;
  featureId: number;
  featureVersionId: number;
  accessLevelId: number;
}

export interface SlcProfileRole {
  "@id"?: string;
  id: number;
  name: string;
  value?: number;
  productProfileId?: number;
}

export interface SlcProductProfile {
  "@id"?: string;
  id: number;
  name: string;
  profileRoles?: JacksonRef<SlcProfileRole>[];
  features?: JacksonRef<SlcFeature>[];
  profileAuthorizations?: SlcProfileAuthorization[];
}

/**
 * Lightweight Standard License Config response from the controller-local
 * GET /slconfig endpoint (~few kB instead of ~9.8 MB).
 *
 * productProfile and profileRole are reduced to { id, name } (plus value on
 * the role). Features, feature versions, access levels, and profile
 * authorizations needed by the information dialog are lifted to the SlcRawLite
 * level so the response no longer carries the complete ProductProfile entity
 * graph.
 *
 * Mutations (PUT /slconfig, create) still use the full SlcRaw type from the
 * original response — the lightweight GET shape is only for the card view.
 */
export interface SlcRawLite {
  "@id"?: string;
  id: number;
  versionId?: number;
  enabled?: boolean;
  expirationDate?: string | null;
  maintenanceDate?: string | null;
  createdDate?: string | null;
  modifiedDate?: string | null;
  numberOfLicenses?: number;
  numberOfOccupiedLicenses?: number;
  isCustomerConfig?: boolean;
  /** Lightweight: only { id, name }. */
  productProfile?: { id: number; name: string } | null;
  /** Lightweight: { id, name, value }. */
  profileRole?: { id: number; name: string; value?: number } | null;
  systemUser?: JacksonRef<SlcSystemUser> | null;
  customer?: { id?: number } | string | null;
  /** Features lifted to SlcRawLite level (not nested inside productProfile). */
  features?: JacksonRef<SlcFeature>[];
  /** ProfileAuthorizations lifted to SlcRawLite level. */
  profileAuthorizations?: SlcProfileAuthorization[];
}

export interface SlcRaw {
  "@id"?: string;
  id: number;
  versionId?: number;
  enabled?: boolean;
  expirationDate?: string | null;
  maintenanceDate?: string | null;
  numberOfLicenses?: number;
  numberOfOccupiedLicenses?: number;
  isCustomerConfig?: boolean;
  productProfile?: JacksonRef<SlcProductProfile> | null;
  profileRole?: JacksonRef<SlcProfileRole> | null;
  /** Resolved System User — used to display context in the page header strip. */
  systemUser?: JacksonRef<SlcSystemUser> | null;
  /** Minimal customer reference — used only to match CustomerContext by id. */
  customer?: { id?: number } | string | null;
}

export interface SlcSystemUserRole {
  "@id"?: string;
  id?: number;
  name?: string;
}

export interface SlcSystemUser {
  "@id"?: string;
  id?: number;
  userName?: string;
  enabled?: boolean;
  systemUserRole?: JacksonRef<SlcSystemUserRole> | null;
}

// ─── Create request ───────────────────────────────────────────────────────────
// Verified legacy POST /slconfig payload.
//
// The backend expects the complete nested ProductProfile and ProfileRole
// objects — NOT numeric IDs or UUID references. The payload is serialized
// via the global apiClient.defaults.transformRequest which applies
// serializeJacksonIdentity, reproducing the ~1.3 MB legacy payload that
// includes the full profileRoles, features, and profileAuthorizations graphs.
//
// Date fields are epoch milliseconds at 23:59:59 local time — matching the
// toEpochMilliseconds convention used across the codebase.
//
// On success the backend returns HTTP 201 with the created SlcRaw object.

export interface SlcCreateRequest {
  /** Must be null on create — backend assigns the persisted id. */
  id: null;
  enabled: boolean;
  versionId: number;
  numberOfLicenses: number;
  numberOfOccupiedLicenses: number;

  /** Maintenance date — epoch ms at 23:59:59 local time. */
  maintenanceDate: number;
  /** Expiration date — epoch ms at 23:59:59 local time. */
  expirationDate: number;
  /** Creation timestamp — epoch ms (Date.now()) at the moment Apply is pressed. */
  createdDate: number;
  /** Modification timestamp — same value as createdDate on creation. */
  modifiedDate: number;

  /**
   * Complete raw CustomerConfig from GET /cust for the selected server.
   * Must not be reduced to { id } or a UUID-only reference.
   */
  customerConfig: CustomerConfigRaw;
  /** Complete ProductProfile object as returned by GET /profiles. */
  productProfile: Record<string, unknown>;
  /** Complete ProfileRole object as returned by GET /profiles. */
  profileRole: Record<string, unknown>;
  /**
   * Complete raw SystemUser from GET /sysusers when the customer has an
   * assigned systemUserId > 0. Null when no System User is assigned.
   */
  systemUser: SystemUser | null;
}

// ─── Update request ───────────────────────────────────────────────────────────
// PUT /slconfig — send the complete existing SlcRaw with only the three
// user-editable fields overwritten. Dates become epoch-ms numbers (the same
// convention as the create flow). All other nested objects are forwarded
// verbatim — do NOT reduce to { id } references.
//
// versionId is preserved from the GET response; the backend advances it and
// returns the new value in the 201 body.

export interface SlcUpdateRequest extends Omit<SlcRaw, "maintenanceDate" | "expirationDate"> {
  /** Overwritten to epoch ms at 23:59:59 local time. */
  maintenanceDate: number;
  /** Overwritten to epoch ms at 23:59:59 local time. */
  expirationDate: number;

  // Additional fields present on the persisted StandardLicenseConfig entity
  // that are not in the minimal SlcRaw read model but must be forwarded on PUT.

  /** Complete CustomerConfig this license belongs to. */
  customerConfig?: CustomerConfigRaw | null;
  /** Creation timestamp preserved from the read record. */
  createdDate?: string | number | null;
  /** Modification timestamp preserved from the read record. */
  modifiedDate?: string | number | null;
  /** Whether this config is customer-scoped. */
  isCustomerConfig?: boolean | null;
}

// ─── API ─────────────────────────────────────────────────────────────────────

export const standardLicenseConfigurationsApi = {
  /**
   * GET /slconfig — returns a lightweight list of config cards.
   *
   * productProfile and profileRole are reduced to { id, name } (plus value
   * for the role). Features, profileAuthorizations, and the System User
   * reference are lifted to the top level so the response is orders of
   * magnitude smaller than the complete JPA entity graph.
   *
   * The backend may return either a direct JSON array or a Spring Page
   * envelope. Both shapes are normalised to a plain SlcRawLite[].
   */
  getAll: async (): Promise<SlcRawLite[]> => {
    const response = await apiClient.get<unknown>("/slconfig");
    const data = response.data;

    // Shape 1: direct array.
    if (Array.isArray(data)) {
      return data as SlcRawLite[];
    }

    // Shape 2: Spring Page envelope.
    if (
      data !== null &&
      typeof data === "object" &&
      Array.isArray((data as Record<string, unknown>).content)
    ) {
      return (data as { content: SlcRawLite[] }).content;
    }

    return [];
  },

  /**
   * POST /slconfig — creates a new Standard License Configuration.
   *
   * Sends the complete nested ProductProfile and ProfileRole objects exactly
   * as returned by GET /profiles — no reduction to IDs or UUIDs.
   * The global apiClient transformRequest applies serializeJacksonIdentity,
   * reproducing the legacy ~1.3 MB payload size.
   *
   * Expects HTTP 201 on success. Returns the created record.
   */
  create: async (request: SlcCreateRequest): Promise<SlcRaw> => {
    const response = await apiClient.post<SlcRaw>("/slconfig", request);
    return response.data;
  },

  /**
   * PUT /slconfig — updates an existing Standard License Configuration.
   *
   * Sends the complete raw Standard License object with only numberOfLicenses,
   * maintenanceDate, and expirationDate overwritten. All other nested fields
   * (productProfile, profileRole, customerConfig, systemUser, etc.) are
   * forwarded exactly as they exist in the raw record.
   *
   * Verified legacy wire payload (Test.txt): the successful PUT /slconfig
   * request and response bodies are both a JSON array containing the single
   * StandardLicenseConfig — e.g. `[{ "id": 5865, "versionId": 6, ... }]` —
   * mirroring the List<StandardLicenseConfig> shape of GET /slconfig, not a
   * bare object. The request is wrapped in a single-element array to match;
   * the updated record is read back from the first array element.
   *
   * The global serializeJacksonIdentity transformer handles cyclic @id
   * references — the same path used by create() and all other mutation calls.
   *
   * versionId is preserved from the raw record; the backend advances it.
   * Expects HTTP 201 on success. Returns the updated record.
   */
  update: async (request: SlcUpdateRequest): Promise<SlcRaw> => {
    const response = await apiClient.put<unknown>("/slconfig", [request]);
    const data = response.data;

    // Verified legacy shape: single-element array.
    if (Array.isArray(data)) {
      return data[0] as SlcRaw;
    }

    // Defensive fallback — not observed in the verified capture, but avoids
    // breaking the caller if a differently-configured backend ever responds
    // with a bare object instead of the array shape.
    return data as SlcRaw;
  },

  /**
   * DELETE /slconfig/{id} — deletes an existing Standard License Configuration.
   *
   * No request body is sent. Expects HTTP 200 on success.
   */
  remove: (id: number) => {
    return apiClient.delete(`/slconfig/${id}`);
  },
};
