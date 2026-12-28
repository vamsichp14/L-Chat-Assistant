import { apiClient } from "./apiConfig";
import type { SystemUserRole } from "@/models/usermodel";

// ─────────────────────────────────────────────────────────────────────────────
// Type Contracts
// NOTE: `password`, `@id`, and `enabled` are intentionally omitted — these
// fields must never be modelled, mapped, or logged on the frontend.
// ─────────────────────────────────────────────────────────────────────────────

/** Ordinal enum as serialized by @Enumerated(EnumType.ORDINAL). */
export type GdprConsentStatusOrdinal = 0 | 1 | 2;
// 0 = PENDING  |  1 = ACCEPTED  |  2 = EXEMPTED

export interface SystemUserRole {
  id: number;
  name: string;
}

/**
 * Nested SystemUser as it arrives from the backend.
 * `password` is WRITE_ONLY in LimasUserDao — it will not appear in the
 * response. All other nullable fields use `| null` to reflect DB reality.
 */
export interface LicenseRequestSystemUser {
  id: number;
  userName: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  company: string | null;
  contact: string | null;
  local: string | null;
  systemUserRole: SystemUserRole | null;
}

/**
 * Shape of a single LicenseRequest object inside the `content[]` array.
 * Matches the Java entity field names exactly.
 *
 * `password` is included here because the LicenceRequestDto PUT body requires
 * it as @NotBlank, and it must travel from the pending request into the
 * processed payload. Never display, log, or persist it.
 *
 * `processedOn` is null for pending requests and a timestamp string once processed.
 */
export interface LicenseRequestApiResponse {
  id: number;
  userName: string | null;
  receivedOn: string | null;
  firstName: string;
  lastName: string;
  email: string;
  company: string | null;
  contact: string | null;
  hardwareId: string;
  featureName: string;
  featureVersion: string;
  local: string | null;
  reasonofRequest: number;
  orderNumber: string | null;
  otherRequestComments: string | null;
  gdprConsentStatus: GdprConsentStatusOrdinal | null;
  systemUser: LicenseRequestSystemUser | null;
  /** Null for pending requests; a timestamp string once the request is processed. */
  processedOn: string | null;
  /** Required by LicenceRequestDto @NotBlank validation on PUT /request.
   *  Never display, log, cache, or store in Zustand/localStorage. */
  password: string;
  enabled: boolean;
}

/**
 * Spring Boot Page<T> envelope returned by paginated endpoints.
 */
export interface SpringPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;   // 0-based current page index
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /request — Create a new pending License Request
//
// Maps to LicenceRqstDto (the DTO accepted by POST /request).
// Sends the imported .lrq fields; the backend assigns the persisted `id`.
// `password` is included because LicenceRqstDto has @NotBlank on that field.
// Do NOT send `id` (it is assigned by the backend), `systemUser`, or
// `processedOn` (those are null/zero for a new pending request).
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /request payload for creating a new pending License Request.
 *
 * Built from parsed .lrq data. The backend persists this as a new
 * LicenseRequest entity and returns it with the assigned numeric `id`.
 * Never log, display, or store `password`.
 */
export interface CreateLicenseRequestPayload {
  userName: string | null;
  receivedOn: string | null;
  firstName: string;
  lastName: string;
  email: string;
  company: string | null;
  contact: string | null;
  hardwareId: string;
  featureName: string;
  featureVersion: string;
  local: string | null;
  reasonofRequest: number;
  orderNumber: string | null;
  otherRequestComments: string | null;
  gdprConsentStatus: GdprConsentStatusOrdinal | null;
  /** Passes through @NotBlank validation on LicenceRqstDto. Never log. */
  password: string;
  enabled: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// API 4 — PUT /request payload type
//
// Maps to LicenceRqstDto (the DTO accepted by PUT /request).
// `id` is a Java primitive long → use number, never null.
// `password` is @NotBlank on LicenceRqstDto — must be sent even though
//   LicenseRequestServiceImpl.update() does not write it back to the entity.
// `systemUser` sends id + userName + systemUserRole — the backend reads these
// fields directly from the DTO rather than resolving the entity by id alone.
// Do not include fields the backend ignores on update: versionTime, @id, etc.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * PUT /request payload for marking a License Request as processed.
 *
 * Required by LicenceRqstDto field mapping. Fields the service does not touch
 * (e.g. featureName, featureVersion, hardwareId) must still be present because
 * ModelMapper maps the full DTO to a LicenseRequest before the service selects
 * which fields to persist. The service then reads from the persisted entity.
 *
 * Security: `password` must travel through the payload — it is validated by
 * @NotBlank on LicenceRqstDto. It must never be logged, displayed, stored in
 * Zustand, localStorage, or React Query cache.
 */
export interface MarkLicenseRequestProcessedRequest {
  id: number;
  userName: string | null;
  /** Passed through for @NotBlank validation — not written to entity on update. Never log. */
  password: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string | null;
  contact: string | null;
  local: string | null;
  hardwareId: string;
  featureName: string;
  featureVersion: string;
  reasonofRequest: number;
  orderNumber: string | null;
  otherRequestComments: string | null;
  gdprConsentStatus: GdprConsentStatusOrdinal | null;
  enabled: boolean;
  /** Epoch milliseconds — use Date.now() when completing. */
  processedOn: number;
  /** SystemUser performing the processing action.
   *  Backend ModelMapper maps this to a SystemUser entity by id, then
   *  generateSystemUserRoleDto() calls .getId()/.getName() on the role —
   *  sending the role object prevents the NPE in generateSystemUserRoleDto(). */
  systemUser: {
    id: number;
    userName: string | null;
    systemUserRole: SystemUserRole;
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// API Service
// ─────────────────────────────────────────────────────────────────────────────

export const licenseRequestsApi = {
  getPending: ({ page, size }: { page: number; size: number }) =>
    apiClient.get<SpringPage<LicenseRequestApiResponse>>(
      "/request/pending",
      { params: { page, size } }
    ),

  /** GET /request/{id} — fetches a single License Request. */
  getById: (id: number | string) =>
    apiClient.get<LicenseRequestApiResponse>(`/request/${id}`),

  /**
   * Creates a new pending License Request from imported .lrq data.
   *
   * Calls POST /request with the LicenceRqstDto shape (no `id`, no
   * `systemUser`, no `processedOn`). The backend assigns a new numeric `id`
   * and persists the record. Returns 201 Created with the full
   * LicenseRequestApiResponse (including the assigned `id`) on success.
   * All errors (400, 401, 403, 409, 500, network) propagate — do not catch.
   */
  create: (payload: CreateLicenseRequestPayload) =>
    apiClient.post<LicenseRequestApiResponse>("/request", payload),

  /**
   * Marks a License Request as processed (API 4).
   *
   * Calls PUT /request with the full LicenceRqstDto shape. The backend
   * sets processedOn and systemUser on the persisted entity, then sends
   * an email notification to the requester.
   *
   * Returns 201 Created with the updated LicenceRqstDto on success.
   * All errors (400, 401, 403, 404, 500, network) propagate — do not catch.
   * Call this only after API 3 (PUT /users) succeeds.
   */
  markProcessed: (payload: MarkLicenseRequestProcessedRequest) =>
    apiClient.put<LicenseRequestApiResponse>(
      "/request",
      payload
    ),

  /**
   * Returns all processed (approved or deleted) License Requests, paginated.
   *
   * Backed by LicenseRequestController#findProcessedLicenseRequests,
   * which calls findByProcessedOnIsNotNull(Pageable).
   *
   * Endpoint: GET /request/processed?page={page}&size={size}
   * Access:   @PreAuthorize("hasRole('SUPERUSER')")
   * Returns:  Page<LicenseRequest> (same shape as /request/pending)
   * Errors (400, 401, 403, 500, network) propagate — do not catch.
   */
  getProcessed: ({ page, size }: { page: number; size: number }) =>
    apiClient.get<SpringPage<LicenseRequestApiResponse>>(
      "/request/processed",
      { params: { page, size } }
    ),
};

// ─────────────────────────────────────────────────────────────────────────────
// API 4 payload builder
// ─────────────────────────────────────────────────────────────────────────────

export interface BuildMarkLicenseRequestProcessedPayloadOptions {
  /** The original pending License Request from the GET /request/pending response. */
  request: LicenseRequestApiResponse;
  /** The System User performing the processing action (from the auth session). */
  processingSystemUserId: number;
  /** Keycloak userName of the processing System User. */
  processingSystemUserName: string | null;
  /** systemUserRole of the processing System User.
   *  Must be non-null — caller is responsible for applying the SUPER_USER
   *  fallback when GET /sysusers returns null for this field. */
  processingSystemUserRole: SystemUserRole;
  /** Timestamp to use as processedOn. Defaults to Date.now() when omitted. */
  processedAt?: number;
}

/**
 * Constructs a validated MarkLicenseRequestProcessedRequest for PUT /request.
 *
 * Copies all required fields from the original pending request. Sets
 * processedOn to the current timestamp and systemUser to the processing
 * system user's id.
 *
 * Throws with a descriptive message when required fields are missing so the
 * caller can surface a validation error before any network request is made.
 * Must only be called after API 3 (PUT /users) completes successfully.
 */
export function buildMarkLicenseRequestProcessedPayload(
  options: BuildMarkLicenseRequestProcessedPayloadOptions
): MarkLicenseRequestProcessedRequest {
  const {
    request,
    processingSystemUserId,
    processingSystemUserName,
    processingSystemUserRole,
    processedAt,
  } = options;

  if (!request.id || request.id <= 0) {
    throw new Error("License Request ID is missing or invalid.");
  }

  if (!request.password?.trim()) {
    throw new Error("License Request password is missing — cannot mark as processed.");
  }

  if (!processingSystemUserId || processingSystemUserId <= 0) {
    throw new Error("A valid processing System User is required.");
  }

  if (!request.email?.trim()) {
    throw new Error("License Request email is missing.");
  }

  if (!request.firstName?.trim() || !request.lastName?.trim()) {
    throw new Error("License Request name fields are missing.");
  }

  if (!request.hardwareId?.trim()) {
    throw new Error("License Request Hardware ID is missing.");
  }

  if (!request.featureName?.trim() || !request.featureVersion?.trim()) {
    throw new Error("License Request feature fields are missing.");
  }

  const processedOn = processedAt ?? Date.now();

  return {
    id: request.id,
    userName: request.userName ?? null,
    // Passed through for @NotBlank validation only — never log or display.
    password: request.password,
    firstName: request.firstName,
    lastName: request.lastName,
    email: request.email,
    company: request.company ?? null,
    contact: request.contact ?? null,
    local: request.local ?? null,
    hardwareId: request.hardwareId,
    featureName: request.featureName,
    featureVersion: request.featureVersion,
    reasonofRequest: request.reasonofRequest,
    orderNumber: request.orderNumber ?? null,
    otherRequestComments: request.otherRequestComments ?? null,
    gdprConsentStatus: request.gdprConsentStatus,
    enabled: request.enabled,
    processedOn,
    systemUser: {
      id: processingSystemUserId,
      userName: processingSystemUserName ?? null,
      systemUserRole: processingSystemUserRole ?? null,
    },
  };
}
