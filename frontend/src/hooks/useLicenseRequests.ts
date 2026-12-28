import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  buildMarkLicenseRequestProcessedPayload,
  licenseRequestsApi,
  type CreateLicenseRequestPayload,
  type LicenseRequestApiResponse,
  type SpringPage,
} from "@/services/api/licenseRequests";
import {
  buildCreateLicenseUserPayload,
  buildUpdateLicenseUserPayload,
  usersApi,
  type ProfileAssignment,
} from "@/services/api/users";
import type { User } from "@/models/usermodel";
import axios from "axios";
import { systemUsersApi } from "@/services/api/systemUsers";
import { approvalScopeApi } from "@/services/api/approvalScope";
import { approvalScopeQueryKeys } from "@/hooks/useApprovalScope";
import { systemUserQueryKeys } from "@/hooks/useSystemUsers";
import { useAuthStore } from "@/stores/authStore";
import { hasAdminRole, hasSuperuserRole } from "@/lib/authRoles";

// ─────────────────────────────────────────────────────────────────────────────
// Query Key Factory
// ─────────────────────────────────────────────────────────────────────────────

export const licenseRequestQueryKeys = {
  all: ["license-requests"] as const,

  pending: (size: number) =>
    ["license-requests", "pending", { size }] as const,

  processed: (size: number) =>
    ["license-requests", "processed", { size }] as const,
};

// ─────────────────────────────────────────────────────────────────────────────
// Approval lookup — existing License User for a pending request
// ─────────────────────────────────────────────────────────────────────────────

export interface ExistingUserGroupRef {
  id: number;
  name: string;
}

export interface ApprovalUserLookup {
  /** false when GET /users/{email} returned 404. */
  userExists: boolean;
  group: ExistingUserGroupRef | null;
  /** IDs of the ProductProfiles already allocated to the existing user. */
  allocatedProfileIds: number[];
  /**
   * The full user from GET /users/{email} (null on 404). Reused by the
   * approval workflow so it does not fetch the same user a second time.
   */
  user: User | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * Extracts the existing user's Group and the IDs of already-allocated
 * ProductProfiles from the GET /users/{email} response. Jackson identity refs
 * (a repeated profile serialised as its "@id") are resolved against the first
 * full occurrence.
 */
function toApprovalUserLookup(user: User): ApprovalUserLookup {
  const rawGroup: unknown = user.group;
  const group =
    isRecord(rawGroup) &&
    typeof rawGroup.id === "number" &&
    typeof rawGroup.name === "string"
      ? { id: rawGroup.id, name: rawGroup.name }
      : null;

  const licenses: unknown[] = Array.isArray(user.licenses) ? user.licenses : [];
  const rawProfiles = licenses.map((l) =>
    isRecord(l) ? l.productProfile : undefined
  );

  const byRef = new Map<string, Record<string, unknown>>();
  for (const p of rawProfiles) {
    if (isRecord(p) && p["@id"] != null) byRef.set(String(p["@id"]), p);
  }

  const allocated = new Set<number>();
  for (const raw of rawProfiles) {
    const p = isRecord(raw)
      ? raw
      : raw != null
      ? byRef.get(String(raw))
      : undefined;
    if (p && typeof p.id === "number") allocated.add(p.id);
  }

  return { userExists: true, group, allocatedProfileIds: [...allocated], user };
}

/**
 * Runs when the Approve panel opens for a pending request:
 *   a. GET /request/{id}      (fire-and-forget; never delays or blocks approval)
 *   b. GET /users/{email}     (404 → userExists=false, other errors propagate)
 */
export function useApprovalUserLookup(requestId: number, email: string) {
  const normalizedEmail = email.trim();

  return useQuery<ApprovalUserLookup>({
    queryKey: ["license-requests", "approval-lookup", requestId, normalizedEmail],
    queryFn: async () => {
      void licenseRequestsApi.getById(requestId).catch(() => undefined);

      const user = await usersApi.getByEmail(normalizedEmail);

      return user
        ? toApprovalUserLookup(user)
        : { userExists: false, group: null, allocatedProfileIds: [], user: null };
    },
    enabled: Boolean(normalizedEmail) && requestId > 0,
    structuralSharing: false, // User graph contains Jackson @id cycles
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook Options
// ─────────────────────────────────────────────────────────────────────────────




interface UsePendingLicenseRequestsOptions {
  size?: number;
  enabled?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

export function usePendingLicenseRequests({
  size = 20,
  enabled,
}: UsePendingLicenseRequestsOptions = {}) {
  // Guard against unauthorised 403s: only fire when the authenticated user
  // holds the superuser role, unless the caller explicitly overrides `enabled`.
  const roles = useAuthStore((s) => s.roles);
  const isSuperuser = hasSuperuserRole(roles);
  const queryEnabled = enabled !== undefined ? enabled && isSuperuser : isSuperuser;

  return useInfiniteQuery<
    SpringPage<LicenseRequestApiResponse>,
    Error,
    { pages: SpringPage<LicenseRequestApiResponse>[] },
    readonly ["license-requests", "pending", { size: number }],
    number
  >({
    queryKey: licenseRequestQueryKeys.pending(size),

    initialPageParam: 0,

    queryFn: ({ pageParam }) =>
      licenseRequestsApi
        .getPending({ page: pageParam, size })
        .then((r) => {
          console.log("[PendingRequests] Loaded:", {
            page: pageParam,
            count: r.data.content.length,
            totalElements: r.data.totalElements,
            totalPages: r.data.totalPages,
          });
          return r.data;
        }),

    getNextPageParam: (lastPage) => {
      if (
        lastPage.last ||
        lastPage.empty ||
        lastPage.number + 1 >= lastPage.totalPages
      ) {
        return undefined;
      }
      return lastPage.number + 1;
    },

    enabled: queryEnabled,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// useProcessedLicenseRequests
// ─────────────────────────────────────────────────────────────────────────────

interface UseProcessedLicenseRequestsOptions {
  size?: number;
  enabled?: boolean;
}

/**
 * Infinite-query hook for GET /request/processed (findByProcessedOnIsNotNull).
 *
 * Enabled only when the authenticated user holds the superuser role AND the
 * caller passes enabled: true (i.e. the History toggle is on).
 *
 * Mirrors usePendingLicenseRequests exactly — same page-size, same
 * getNextPageParam logic, same response type, same React Query config.
 */
export function useProcessedLicenseRequests({
  size = 20,
  enabled,
}: UseProcessedLicenseRequestsOptions = {}) {
  const roles = useAuthStore((s) => s.roles);
  const isSuperuser = hasSuperuserRole(roles);
  const queryEnabled = enabled !== undefined ? enabled && isSuperuser : false;

  return useInfiniteQuery<
    SpringPage<LicenseRequestApiResponse>,
    Error,
    { pages: SpringPage<LicenseRequestApiResponse>[] },
    readonly ["license-requests", "processed", { size: number }],
    number
  >({
    queryKey: licenseRequestQueryKeys.processed(size),

    initialPageParam: 0,

    queryFn: ({ pageParam }) =>
      licenseRequestsApi
        .getProcessed({ page: pageParam, size })
        .then((r) => r.data),

    getNextPageParam: (lastPage) => {
      if (
        lastPage.last ||
        lastPage.empty ||
        lastPage.number + 1 >= lastPage.totalPages
      ) {
        return undefined;
      }
      return lastPage.number + 1;
    },

    enabled: queryEnabled,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// useCompleteLicenseRequest
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Everything the Complete workflow needs, gathered from dialog state.
 *
 * `apiResponse` carries the raw backend object including `password` — it must
 * never be logged, toasted, stored in Zustand, localStorage, or React Query
 * cache beyond the duration of the mutation.
 *
 * `profileAssignments` uses numeric IDs resolved from the real Profile and
 * ProfileRole data — not the mock string IDs used for display only.
 */
// ─────────────────────────────────────────────────────────────────────────────
// useDeleteLicenseRequest
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Input for the delete (dismiss without assignment) workflow.
 * Only the raw API response and the Keycloak preferred_username are needed —
 * no hardware IDs, no group, no profile assignments.
 */
export interface DeleteLicenseRequestInput {
  /** Raw API object from the pending list. */
  apiResponse: LicenseRequestApiResponse;
  /** Keycloak preferred_username from authStore.user.username. */
  preferredUsername: string;
}

/**
 * Marks a pending License Request as processed WITHOUT creating or updating a
 * License User.  Mirrors the legacy "delete" behaviour:
 *
 *   API 0: GET /sysusers  — resolve processing System User
 *   API 1: PUT /request   — mark processed (no user creation, no assignment)
 *
 * On success the pending-requests query is invalidated so the row disappears
 * after the next backend refresh.  No optimistic removal — the row stays until
 * the refetch confirms the backend accepted the change.
 */
export function useDeleteLicenseRequest() {
  const queryClient = useQueryClient();
  const currentUsername = useAuthStore((s) => s.user?.username ?? "");

  return useMutation({
    mutationFn: async (input: DeleteLicenseRequestInput) => {
      const { apiResponse, preferredUsername } = input;

      // ── API 0: Resolve the processing System User ────────────────────────
      const systemUser = await systemUsersApi.resolveByUsername(preferredUsername);
      if (!systemUser) {
        throw new Error(
          "The logged-in Keycloak user is not mapped to a LIMAS System User. " +
          "Contact your administrator to link the account before deleting requests."
        );
      }

      // ── Role resolution with SUPER_USER fallback ─────────────────────────
      const roles = useAuthStore.getState().roles;
      const isSuperuser = hasSuperuserRole(roles);

      if (!systemUser.systemUserRole && !isSuperuser) {
        throw new Error(
          "The logged-in user does not have permission to delete license requests."
        );
      }

      const processingSystemUserRole: { id: number; name: "ADMIN_USER" | "SUPER_USER" } =
        systemUser.systemUserRole ?? { id: 2, name: "SUPER_USER" as const };

      // ── API 1: PUT /request — mark processed with no license assignment ──
      const markPayload = buildMarkLicenseRequestProcessedPayload({
        request: apiResponse,
        processingSystemUserId: systemUser.id!,
        processingSystemUserName: systemUser.userName ?? null,
        processingSystemUserRole,
      });

      await licenseRequestsApi.markProcessed(markPayload);

      return { requestId: apiResponse.id };
    },

    onSuccess: () => {
      // Invalidate and refetch — let the backend response determine the new list.
      void queryClient.invalidateQueries({
        queryKey: licenseRequestQueryKeys.all,
      });
    },

    onError: () => {
      // Errors are surfaced by the caller via mutation.error.message.
    },

    retry: 0,

    meta: { currentUsername },
  });
}

export interface CompleteLicenseRequestInput {
  /** Raw API object — retains password, processedOn, and all backend fields. */
  apiResponse: LicenseRequestApiResponse;
  /** Keycloak preferred_username from authStore.user.username. */
  preferredUsername: string;
  /** Hardware ID strings selected/confirmed in the dialog. */
  selectedHardwareIdStrings: string[];
  /** Numeric Group ID selected in the dialog. */
  groupId: number;
  /** Resolved Profile + Role pairs with expiration and maintenance dates. */
  profileAssignments: Array<ProfileAssignment & {
    expirationDate: string;
    maintenanceDate: string;
  }>;
  /**
   * Pre-resolved existing License User from a prior lookup (e.g. the dialog's
   * lookupImportedUser result). When provided, API 1 (GET /users/{email}) is
   * skipped and this value is used directly, eliminating a duplicate request.
   *
   * - `User` object  → user exists; use as licenseUser (skip POST /users).
   * - `null`         → user does not exist; proceed with POST /users.
   * - `undefined`    → no pre-resolved result; run the normal GET /users lookup.
   */
  resolvedExistingUser?: User | null;
}

/**
 * Executes the four-step License Request completion workflow:
 *
 *   API 0: GET /sysusers/{username}   — resolve processing System User
 *   API 1: GET /users/{email}         — find existing License User (null = not found)
 *   API 2: POST /users                — create License User (only when API 1 = null)
 *   API 3: PUT /users                 — add Hardware IDs and License assignments
 *   API 4: PUT /request               — mark the License Request as processed
 *
 * The mutation invalidates only the pending-requests query on success.
 * On partial failure (API 3 succeeds, API 4 fails), a specific error message
 * is shown — the workflow must NOT be automatically retried because doing so
 * would duplicate License assignments.
 */
export function useCompleteLicenseRequest() {
  const queryClient = useQueryClient();
  const currentUsername = useAuthStore((s) => s.user?.username ?? "");

  return useMutation({
    mutationFn: async (input: CompleteLicenseRequestInput) => {
      const {
        apiResponse,
        preferredUsername,
        selectedHardwareIdStrings,
        groupId,
        profileAssignments,
      } = input;

      // ── API 0: Resolve the processing System User ────────────────────────
      // Primary path  (ADMIN): GET /sysusers — @PreAuthorize("hasRole('ADMIN')")
      //   resolveByUsername fetches all System Users and matches by userName.
      //   Returns the full SystemUser object including id, userName, systemUserRole.
      //
      // Fallback path (SUPERUSER): GET /approval-scope/current
      //   @PreAuthorize("hasAnyRole('ADMIN', 'SUPERUSER')") — permitted for both.
      //   GET /sysusers throws 403 for SUPERUSER; catch that error specifically and
      //   route to approval-scope. ApprovalScopeDto.systemUserId is the persisted
      //   LIMAS System User ID for the caller — the same value SystemUserDashboard
      //   reads at approvalScopeQuery.data?.systemUserId for the Super User path.
      const roles = useAuthStore.getState().roles;
      const isSuperuser = hasSuperuserRole(roles);

      let processingSystemUserId: number;
      let processingSystemUserName: string | null;
      let processingSystemUserRole: { id: number; name: "ADMIN_USER" | "SUPER_USER" };

      // Attempt the primary path. resolveByUsername calls GET /sysusers which
      // throws (does not return null) for 403. Catch 403 and fall through to the
      // approval-scope path when the Keycloak session confirms SUPERUSER.
      //
      // GET /sysusers is slow (full list). Both lookups go through the query
      // cache using the same keys as the dashboard (useSystemUserByUsername /
      // useApprovalScope), so an already-loaded value is reused with no request.
      // A SUPERUSER-only caller is known to get 403 from GET /sysusers, so that
      // call is skipped and the approval-scope path is used directly.
      const normalizedUsername = (preferredUsername ?? "").trim().toLowerCase();

      let systemUser = null;
      let sysusers403 = false;

      // Skip the primary GET /sysusers path when:
      //   - the user is SUPERUSER-only (GET /sysusers returns 403 for them)
      //   - the Keycloak username is empty (resolveByUsername returns null)
      // In both cases fall through to the approval-scope path at line ~474.
      if (isSuperuser && !hasAdminRole(roles)) {
        sysusers403 = true;
      } else if (!normalizedUsername) {
        // No username — resolveByUsername will return null.  For a Super User
        // this is expected (the approval-scope endpoint does not need one),
        // so route to the fallback path instead of surfacing an error.
        if (isSuperuser) {
          sysusers403 = true;
        }
      } else {
        try {
          systemUser = await queryClient.fetchQuery({
            queryKey: systemUserQueryKeys.byUsername(normalizedUsername),
            queryFn: () => systemUsersApi.resolveByUsername(normalizedUsername),
            staleTime: 5 * 60 * 1000,
          });
        } catch (sysusersError: unknown) {
          if (axios.isAxiosError(sysusersError) && sysusersError.response?.status === 403) {
            sysusers403 = true;
          } else {
            // Non-403 error (network, 500, etc.) — propagate.
            throw sysusersError;
          }
        }
      }

      if (systemUser) {
        // Primary path: full SystemUser resolved from GET /sysusers (ADMIN).
        if (!systemUser.systemUserRole && !isSuperuser) {
          throw new Error(
            "The logged-in user does not have permission to complete license requests."
          );
        }
        processingSystemUserId = systemUser.id!;
        processingSystemUserName = systemUser.userName ?? null;
        processingSystemUserRole =
          systemUser.systemUserRole ?? { id: 2, name: "SUPER_USER" as const };
      } else if (sysusers403 && isSuperuser) {
        // Fallback path: GET /sysusers returned 403 and Keycloak confirms SUPERUSER.
        // Resolve the processing System User ID from GET /approval-scope/current.
        const scope = await queryClient.fetchQuery({
          queryKey: approvalScopeQueryKeys.current(currentUsername),
          queryFn: () => approvalScopeApi.getCurrent(),
          staleTime: 2 * 60 * 1000,
        });
        const scopeSystemUserId = scope.systemUserId;

        if (!scopeSystemUserId || scopeSystemUserId <= 0) {
          throw new Error(
            "The logged-in System User could not be resolved via approval scope. " +
            "Contact your administrator to link the account before completing requests."
          );
        }

        processingSystemUserId = scopeSystemUserId;
        processingSystemUserName = preferredUsername ?? null;
        processingSystemUserRole = { id: 2, name: "SUPER_USER" as const };
      } else {
        throw new Error(
          "The logged-in Keycloak user is not mapped to a LIMAS System User. " +
          "Contact your administrator to link the account before completing requests."
        );
      }

      // ── Build create payload (needed for both branches) ─────────────────
      const createPayload = buildCreateLicenseUserPayload({
        request: apiResponse,
        password: apiResponse.password,
        groupId,
        hardwareIdStrings: selectedHardwareIdStrings,
      });

      // ── API 1: GET /users/{email} — find existing License User ───────────
      // When resolvedExistingUser is provided (pre-resolved by the dialog's
      // lookupImportedUser), skip the network request entirely:
      //   resolvedExistingUser = User object → user exists, reuse it
      //   resolvedExistingUser = null         → user not found, proceed to POST
      //   resolvedExistingUser = undefined    → not pre-resolved, call API
      let existingUser: User | null;
      if (input.resolvedExistingUser !== undefined) {
        existingUser = input.resolvedExistingUser;
      } else {
        // Returns null (404 → null) for a new user; all other errors propagate.
        existingUser = await usersApi.getByEmail(apiResponse.email);
      }

      // ── API 2: POST /users — create only when no existing user found ─────
      let licenseUser: User;

      if (existingUser) {
        licenseUser = existingUser;
      } else {
        licenseUser = await usersApi.createFromLicenseRequest(createPayload);
      }

      if (!licenseUser) {
        throw new Error(
          "The License User could not be resolved or created."
        );
      }

      // ── API 3: Add Hardware IDs and License assignments ──────────────────
      // Each profile assignment supplies its own expiration/maintenance dates.
      // Use the first assignment's dates as the shared date for all entries
      // when dates differ per assignment (builder applies per-assignment dates).
      //
      // The builder and the network call are wrapped together so that a builder
      // validation failure (e.g. missing persisted Hardware ID, date in the past)
      // surfaces its safe message rather than being swallowed by a generic string.
      try {
        const updatePayload = buildUpdateLicenseUserPayload({
          user: licenseUser,
          selectedHardwareIdStrings,
          profileAssignments: profileAssignments.map((a) => ({
            profileId: a.profileId,
            roleId: a.roleId,
          })),
          groupId,
          expirationDate: profileAssignments[0]?.expirationDate ?? "",
          maintenanceDate: profileAssignments[0]?.maintenanceDate ?? "",
        });

        await usersApi.updateFromLicenseRequest(updatePayload);
      } catch (error: unknown) {
        const cause =
          error instanceof Error
            ? error.message
            : "Unknown assignment error.";

        throw new Error(
          `License assignments could not be prepared or saved: ${cause}`
        );
      }

      // ── API 4: Mark the License Request as processed ─────────────────────
      const markPayload = buildMarkLicenseRequestProcessedPayload({
        request: apiResponse,
        processingSystemUserId,
        processingSystemUserName,
        processingSystemUserRole,
      });

      let processedRecord: LicenseRequestApiResponse | null = null;
      try {
        const markResponse = await licenseRequestsApi.markProcessed(markPayload);
        processedRecord = markResponse.data ?? null;
      } catch (markError) {
        // License assignments were already applied — do not retry the full workflow.
        throw new Error(
          "The License Request was assigned, but it could not be marked as processed. " +
          "The user's licenses have been saved. Contact your administrator to mark " +
          "this request as processed manually (ID: " + apiResponse.id + ")."
        );
      }

      return { requestId: apiResponse.id, processedRecord };
    },

    onSuccess: (data, input) => {
      // ── Invalidate user queries so the User & License Hub picks up the
      // ── new licenses, profile/role assignments, and Group changes.
      queryClient.invalidateQueries({ queryKey: ['users'] });

      // ── Remove from pending cache ─────────────────────────────────────────
      // Optimistic removal: filter the completed request out of every loaded
      // pending page. Uses setQueriesData so no GET /request/pending refetch.
      queryClient.setQueriesData<{ pages: SpringPage<LicenseRequestApiResponse>[] }>(
        { queryKey: licenseRequestQueryKeys.pending(20) },
        (cached) => {
          if (!cached?.pages) return cached;
          return {
            ...cached,
            pages: cached.pages.map((page) => ({
              ...page,
              content: page.content.filter(
                (r) => r.id !== input.apiResponse.id
              ),
              totalElements: Math.max(0, page.totalElements - 1),
            })),
          };
        }
      );

      // ── Prepend to processed cache (History) ─────────────────────────────
      // When markProcessed returned the complete persisted record, prepend it
      // to the first page of the processed cache. This makes the approved
      // request appear in History immediately without a GET /request/processed.
      // Only update if the processed cache is already loaded (History was open).
      const processedRecord = data.processedRecord;
      if (processedRecord && processedRecord.id > 0) {
        queryClient.setQueriesData<{ pages: SpringPage<LicenseRequestApiResponse>[] }>(
          { queryKey: licenseRequestQueryKeys.processed(20) },
          (cached) => {
            if (!cached?.pages || cached.pages.length === 0) return cached;
            const [firstPage, ...rest] = cached.pages;
            return {
              ...cached,
              pages: [
                {
                  ...firstPage,
                  content: [processedRecord, ...firstPage.content],
                  totalElements: firstPage.totalElements + 1,
                },
                ...rest,
              ],
            };
          }
        );
      }
    },

    onError: () => {
      // Errors are surfaced by the dialog via mutation.error.message.
      // No generic toast here — the dialog shows stage-specific messages.
    },

    // Explicit retry: 0 — partial success (API 3 done, API 4 failed) must not
    // automatically retry and create duplicate license assignments.
    retry: 0,

    // Surface the username from the store so callers can pass it directly
    // without reading the store themselves.
    meta: { currentUsername },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// useCreateLicenseRequest
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Creates a new pending License Request via POST /request.
 *
 * Used by the Import License Request dialog to submit an imported .lrq file
 * as a new pending request. The backend assigns the real numeric `id`.
 *
 * On success: invalidates licenseRequestQueryKeys.all so the pending list
 * refetches and the new item appears without a full page reload.
 *
 * Retry: 0 — a failed POST may or may not have persisted; do not retry
 * automatically to avoid creating duplicate records.
 */
export function useCreateLicenseRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateLicenseRequestPayload) =>
      licenseRequestsApi.create(payload).then((r) => r.data),

    onSuccess: (createdRequest) => {
      // Surgically prepend the created request to the first page of the pending
      // cache instead of invalidating. This prevents a GET /request/pending
      // refetch during the inline direct-approve flow where Stage 2 will remove
      // the request from pending immediately afterward.
      // If the response lacks a valid id, skip the cache update.
      if (!createdRequest?.id || createdRequest.id <= 0) return;

      queryClient.setQueriesData<{ pages: SpringPage<LicenseRequestApiResponse>[] }>(
        { queryKey: licenseRequestQueryKeys.pending(20) },
        (cached) => {
          if (!cached?.pages || cached.pages.length === 0) return cached;
          const [firstPage, ...rest] = cached.pages;
          // Do not prepend if this id is already present (idempotency guard).
          if (firstPage.content.some((r) => r.id === createdRequest.id)) {
            return cached;
          }
          return {
            ...cached,
            pages: [
              {
                ...firstPage,
                content: [createdRequest, ...firstPage.content],
                totalElements: firstPage.totalElements + 1,
              },
              ...rest,
            ],
          };
        }
      );
    },

    onError: () => {
      // Errors surfaced by the dialog via mutation.error.message.
    },

    retry: 0,
  });
}
