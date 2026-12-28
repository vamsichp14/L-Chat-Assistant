import axios from "axios";
import { useQuery } from "@tanstack/react-query";

import { systemUsersApi } from "@/services/api/systemUsers";

// ─── View model ───────────────────────────────────────────────────────────────
// Only the fields required for the Edit Customer System User row.

export interface ServerLicenseSystemUserView {
  id: number;
  userName: string;
}

// ─── Query key ────────────────────────────────────────────────────────────────

export const serverLicenseSystemUserQueryKey = (systemUserId: number) =>
  ["server-license-system-user", systemUserId] as const;

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Resolves the System User assigned to a Server License customer for display
 * inside the Edit Customer panel (Full License and Hybrid server types only).
 *
 * Strategy:
 *   GET /sysusers  (full list — already used by System User Dashboard)
 *   → find first entry whose id === systemUserId
 *   → extract userName for display
 *
 * This avoids GET /sysusers/i/{id}, which returns 404 in production because
 * limas.entities.select.criteria=uuid routes that endpoint through findByUuid()
 * rather than findById(), making it structurally incompatible with numeric PKs.
 *
 * The list is shared via React Query's cache key ["server-license-system-user",
 * systemUserId], so switching between Server Licenses reuses the same cached
 * response when the list has already been fetched.
 *
 * Enabled only when:
 *   - systemUserId is a finite positive number
 *   - Caller passes a valid ID (null/undefined/0 disables the query)
 *
 * null result → "Unavailable" (systemUserId present but no matching user in list)
 * error state → "Unable to load"
 */
export function useServerLicenseSystemUser(
  systemUserId: number | null | undefined
) {
  const isValidId =
    typeof systemUserId === "number" &&
    Number.isFinite(systemUserId) &&
    systemUserId > 0;

  return useQuery({
    queryKey: serverLicenseSystemUserQueryKey(isValidId ? systemUserId! : 0),

    queryFn: async (): Promise<ServerLicenseSystemUserView | null> => {
      if (!isValidId || systemUserId == null) return null;

      // Fetch full list — GET /sysusers
      // The SystemUser DTO returned by the backend does not include password,
      // hash, or other credentials; only display fields are present in the list.
      const allUsers = await systemUsersApi.getAll();

      const match = allUsers.find((u) => u.id === systemUserId);

      if (!match) return null; // ID not found in list — show "Unavailable"

      const userName = match.userName?.trim();
      if (!userName) return null; // present but blank — show "Unavailable"

      return { id: match.id!, userName };
    },

    enabled: isValidId,

    // 2-minute staleTime matches GET /cust; the list is unlikely to change
    // within a single Edit Customer session.
    staleTime: 2 * 60 * 1000,

    refetchOnWindowFocus: false,

    // Retry once for transient network failures.
    // Do not retry auth failures.
    retry: (failureCount, error) => {
      if (failureCount >= 1) return false;
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 401 || status === 403) return false;
      }
      return true;
    },

    // The SystemUser graph contains Jackson back-references (groups, profiles).
    // Disable structural sharing to prevent deep-walk issues.
    structuralSharing: false,
  });
}
