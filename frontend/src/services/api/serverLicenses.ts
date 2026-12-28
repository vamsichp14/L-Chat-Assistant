import { apiClient } from "./apiConfig";

// ─── Raw response types ────────────────────────────────────────────────────────
// Represents the shape of GET /cust (List<CustomerConfig>) after the shared
// apiClient interceptor has resolved Jackson @JsonIdentityInfo back-references.
//
// Only the properties needed to build the page view model are declared.
// customerLicense is intentionally absent from this type — it must never
// enter the view model, be logged, or be displayed.

/** A product profile reference as it appears inside a config record. */
export interface CustomerConfigProfileRaw {
  id?: number;
  name?: string | null;
  /** Jackson @id — present only on first occurrence; string refs are resolved by apiClient. */
  "@id"?: string;
  [key: string]: unknown;
}

/** A profile role reference as it appears inside a config record. */
export interface CustomerConfigRoleRaw {
  id?: number;
  name?: string | null;
  "@id"?: string;
  [key: string]: unknown;
}

/** A floating license configuration as nested inside a UserGroup. */
export interface FloatingLicenseConfigRaw {
  "@id"?: string;
  id: number;
  enabled?: boolean | null;
  numberOfLicenses?: number | null;
  numberOfOccupiedLicenses?: number | null;
  maxCheckoutTimeInHours?: number | null;
  availableForCheckout?: boolean | null;
  maintenanceDate?: string | null;
  expirationDate?: string | null;
  productProfile?: CustomerConfigProfileRaw | string | null;
  profileRole?: CustomerConfigRoleRaw | string | null;
}

/** A user group as nested inside a CustomerConfig. */
export interface CustomerConfigGroupRaw {
  "@id"?: string;
  id: number;
  uuid?: string | null;
  name?: string | null;
  enabled?: boolean | null;
  isCustomerConfig?: boolean | null;
  floatingLicenseConfigs?: FloatingLicenseConfigRaw[] | null;
}

/** A standard license configuration as nested inside a CustomerConfig. */
export interface StandardLicenseConfigRaw {
  "@id"?: string;
  id: number;
  enabled?: boolean | null;
  numberOfLicenses?: number | null;
  numberOfOccupiedLicenses?: number | null;
  maintenanceDate?: string | null;
  expirationDate?: string | null;
  productProfile?: CustomerConfigProfileRaw | string | null;
  profileRole?: CustomerConfigRoleRaw | string | null;
}

/**
 * A single Customer Configuration record as returned by GET /cust.
 *
 * customerLicense is intentionally excluded — it is sensitive encrypted data
 * that must never enter the frontend view model or be rendered.
 */
export interface CustomerConfigRaw {
  "@id"?: string;
  id: number;
  uuid?: string | null;
  name?: string | null;
  serverHardwareId?: string | null;
  systemUserId?: number | null;
  isFullLicense?: boolean | null;
  isHybrid?: boolean | null;
  isStandard?: boolean | null;
  userGroups?: CustomerConfigGroupRaw[] | null;
  standardLicenseConfigs?: StandardLicenseConfigRaw[] | null;
}

// ─── Update request ───────────────────────────────────────────────────────────
// Constructed by spreading the complete raw CustomerConfigRaw from GET /cust
// and overwriting only the three user-editable fields: name, serverHardwareId,
// and the server-type flags.
//
// standardLicenseConfigs and userGroups are forwarded as the complete raw
// objects (not reduced to { id } refs) because CustomerLicenseGenerator reads
// expirationDate, maintenanceDate, numberOfLicenses, productProfile, and
// profileRole from these nested objects when regenerating customerLicense.
//
// customerLicense is intentionally excluded — the service regenerates it.
// id is required (service throws when id === 0).

export interface UpdateCustomerConfigRequest {
  id: number;
  uuid?: string | null;
  name: string;
  serverHardwareId: string;
  systemUserId: number;          // primitive long — 0 when unassigned
  isStandard: boolean;
  isHybrid: boolean;
  isFullLicense: boolean;
  userGroups: CustomerConfigGroupRaw[];
  standardLicenseConfigs: StandardLicenseConfigRaw[];
}

// ─── Create request ───────────────────────────────────────────────────────────
// POST /cust — creates a new Customer Configuration (server license record).
//
// The backend assigns id, uuid, customerLicense, userGroups ([]),
// standardLicenseConfigs ([]), and systemUserId (0). None of those fields are
// sent by the frontend — this request carries only the five user-editable
// fields verified against the legacy contract.
//
// Exactly one of isStandard / isHybrid / isFullLicense must be true.

export interface CreateCustomerConfigRequest {
  name: string;
  serverHardwareId: string;
  isStandard: boolean;
  isHybrid: boolean;
  isFullLicense: boolean;
}

// ─── Export response ──────────────────────────────────────────────────────────
// GET /cust/c/{id} returns the complete CustomerConfig *including* the
// generated encrypted server-license string in customerLicense.
//
// This type is intentionally separate from CustomerConfigRaw — customerLicense
// must never enter the normal view-model pipeline. It is consumed here only to
// extract the raw string for browser download; it is never logged, stored in
// component state, or rendered to the UI.

export interface ExportServerLicenseResponse {
  customerLicense: string;
  [key: string]: unknown; // remaining CustomerConfig fields — not consumed by the frontend
}

// ─── API ──────────────────────────────────────────────────────────────────────

export const serverLicensesApi = {
  /**
   * GET /cust — returns the list of all Customer Configuration (server license) records.
   *
   * The backend endpoint is /limas/api/cust.
   * The apiClient base URL already includes /limas/api, so the path here is "/cust".
   *
   * Jackson @JsonIdentityInfo back-references are resolved by the shared
   * apiClient response interceptor before this function receives the data.
   *
   * customerLicense is not included in CustomerConfigRaw and is therefore
   * never captured or forwarded to the view model.
   */
  getAll: async (): Promise<CustomerConfigRaw[]> => {
    const response = await apiClient.get<CustomerConfigRaw[]>("/cust");
    return Array.isArray(response.data) ? response.data : [];
  },

  /**
   * GET /cust/c/{id} — generates and returns the server license for a CustomerConfig.
   *
   * The backend regenerates the encrypted customerLicense on every call.
   * The response contains the complete CustomerConfig; the frontend reads
   * only response.customerLicense and uses it as raw download content.
   *
   * customerLicense must not be trimmed, parsed, decoded, or re-encoded.
   * It must not be stored in any view-model cache or React state beyond the
   * transient export handler.
   */
  exportServerLicense: async (
    customerConfigId: number
  ): Promise<unknown> => {
    // Legacy export endpoint: GET /cust/c/{numericId}
    //
    // Production behavior (limas.entities.select.criteria=id):
    //   Finds the CustomerConfig by numeric ID and returns the complete record
    //   including the generated encrypted customerLicense string.
    //
    // Local / uuid-criteria behavior (limas.entities.select.criteria=uuid):
    //   The numeric value "5834" is treated as a UUID string, findByUuid("5834")
    //   returns null, and the endpoint responds HTTP 200 with an empty body.
    //
    // The return type is `unknown` because the response body may be:
    //   - A JSON object with a customerLicense field (production)
    //   - A plain string  (alternative backend serialisation)
    //   - An empty string (uuid-criteria environment)
    //   - null / undefined (axios with no content-type / empty body)
    //
    // The caller resolves the license value safely and falls back to the cached
    // raw GET /cust record when the body is empty.
    const response = await apiClient.get<unknown>(`/cust/c/${customerConfigId}`);
    return response.data;
  },

  /**
   * PUT /cust — updates an existing Customer Configuration (server license record).
   *
   * Payload is constructed from the complete raw GET /cust record with only
   * name, serverHardwareId, and server-type flags overwritten.
   *
   * standardLicenseConfigs and userGroups are forwarded as complete raw objects
   * so CustomerLicenseGenerator can read expirationDate, maintenanceDate, etc.
   *
   * customerLicense is intentionally absent — the service regenerates it.
   * Returns the updated record on 200.
   * Throws for 400, 401, 403, 500, and network failures.
   */
  update: async (
    request: UpdateCustomerConfigRequest
  ): Promise<CustomerConfigRaw> => {
    const response = await apiClient.put<CustomerConfigRaw>("/cust", request);
    return response.data;
  },

  /**
   * POST /cust — creates a new Customer Configuration (server license record).
   *
   * Sends only the five user-editable fields: name, serverHardwareId, and the
   * three server-type flags (exactly one true). id, uuid, customerLicense,
   * userGroups, standardLicenseConfigs, and systemUserId are never sent — the
   * backend assigns and returns them.
   *
   * The payload is a plain object; apiClient's shared transformRequest handles
   * JSON serialization the same way as every other mutation on this service —
   * no manual serialization here.
   *
   * Expects HTTP 201 on success with the persisted record. Throws for 400,
   * 401, 403, 500, and network failures.
   */
  createCustomer: async (
    request: CreateCustomerConfigRequest
  ): Promise<CustomerConfigRaw> => {
    const response = await apiClient.post<CustomerConfigRaw>("/cust", request);
    return response.data;
  },

  /**
   * DELETE /cust/{id} — deletes an existing Customer Configuration.
   *
   * Verified legacy flow: any associated User Groups (and their Floating
   * Licenses) must be deleted first before this call is made — the caller is
   * responsible for that sequencing. This method only issues the final
   * customer delete.
   *
   * No request body is sent. Expects HTTP 200 on success. Throws for 403,
   * other failures, and network errors — the caller decides how to surface
   * the error; caches must not be invalidated on failure.
   */
  deleteCustomer: async (id: number): Promise<void> => {
    await apiClient.delete(`/cust/${id}`);
  },
};
