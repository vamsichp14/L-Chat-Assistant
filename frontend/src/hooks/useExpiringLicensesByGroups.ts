/**
 * useExpiringLicensesByGroups
 *
 * Fetches expiring licenses via GET /users/f with a date filter, as an
 * alternative to the legacy GET /license/{mode}/{cutoff}/{systemUserId} route.
 *
 * Flow:
 *   1. Caller supplies externalGroupIds (from account-scoped User Groups API).
 *   2. Format cutoffDate as "MMMM d, yyyy" (same format the legacy endpoint uses)
 *   3. usersApi.getPaginated({ groupIds, expirationDate | maintenanceDate })
 *   4. Flatten each User's licenses[] → ExpiringLicensePageItem[]
 *
 * The existing useExpiringLicensesInfinite (legacy /license/ route) is untouched.
 */

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { usersApi } from "@/services/api/users";
import { formatLegacyLicenseCutoffDate } from "@/services/api/licenses";
import type { ExpiringLicensePageItem } from "@/services/api/licenses";
import type { License, User } from "@/models/usermodel";

// ─────────────────────────────────────────────────────────────────────────────
// Options
// ─────────────────────────────────────────────────────────────────────────────
export interface UseExpiringLicensesByGroupsOptions {
  filterType: "expiration" | "maintenance";
  /** ISO date string or Date. Normalised to "MMMM d, yyyy" for the API param. */
  cutoffDate: string | Date | null;
  page?: number;
  size?: number;
  enabled?: boolean;
  /** Required — group IDs from the account-scoped User Groups summary API. */
  groupIds: string[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Map a User + one of its License records → ExpiringLicensePageItem
// ─────────────────────────────────────────────────────────────────────────────
const licenseToPageItem = (
  license: License,
  user: User
): ExpiringLicensePageItem => ({
  id: license.id,
  userId: user.id,
  firstName: user.firstName ?? "",
  lastName: user.lastName ?? "",
  email: user.email ?? "",
  company: user.company ?? "",
  profile: license.productProfile?.name ?? "",
  hardwareId: license.hardwareId?.hardwareId ?? license.hardwareId?.hardwareIdString ?? "",
  expirationDate: license.expirationDate ?? null,
  maintenanceDate: license.maintenanceDate ?? null,
  enabled: license.enabled,
});

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────
export const useExpiringLicensesByGroups = (
  options: UseExpiringLicensesByGroupsOptions
) => {
  const {
    filterType,
    cutoffDate,
    page = 0,
    size = 50,
    enabled = true,
    groupIds,
  } = options;

  // Format cutoff date — same helper as the legacy hook uses
  const formattedCutoff = useMemo(() => {
    if (!cutoffDate) return "";
    try {
      return formatLegacyLicenseCutoffDate(cutoffDate);
    } catch {
      return "";
    }
  }, [cutoffDate]);

  const isEnabled =
    enabled &&
    groupIds.length > 0 &&
    formattedCutoff !== "";

  // Step 5: call /users/f with the date filter
  const queryResult = useQuery({
    queryKey: [
      "expiring-licenses-by-groups",
      filterType,
      formattedCutoff,
      groupIds,
      page,
      size,
    ],
    queryFn: async () => {
      const dateFilter =
        filterType === "expiration"
          ? { expirationDate: formattedCutoff }
          : { maintenanceDate: formattedCutoff };

      // Step 5 & 6: fetch paginated users and flatten their licenses
      const result = await usersApi.getPaginated({
        groupIds,
        ...dateFilter,
        page,
        size,
      });

      // Flatten each user's licenses[] into ExpiringLicensePageItem rows
      const seenIds = new Set<number>();
      const items: ExpiringLicensePageItem[] = [];
      for (const user of result.users) {
        if (!Array.isArray(user.licenses)) continue;
        for (const license of user.licenses) {
          if (seenIds.has(license.id)) continue;
          seenIds.add(license.id);
          items.push(licenseToPageItem(license, user));
        }
      }

      // Sort: upcoming nearest first → later upcoming → most recently expired → older expired → null last
      const getActiveDateTime = (item: ExpiringLicensePageItem): number | null => {
        const value =
          filterType === "maintenance" ? item.maintenanceDate : item.expirationDate;
        if (!value) return null;
        const time = new Date(value).getTime();
        return Number.isNaN(time) ? null : time;
      };

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayMs = today.getTime();

      items.sort((a, b) => {
        const aTime = getActiveDateTime(a);
        const bTime = getActiveDateTime(b);

        if (aTime === null && bTime === null) return 0;
        if (aTime === null) return 1;
        if (bTime === null) return -1;

        const aUpcoming = aTime >= todayMs;
        const bUpcoming = bTime >= todayMs;

        if (aUpcoming && !bUpcoming) return -1;
        if (!aUpcoming && bUpcoming) return 1;
        if (aUpcoming && bUpcoming) return aTime - bTime;   // nearest upcoming first
        return bTime - aTime;                                // most recently expired first
      });

      return {
        items,
        hasNextPage: !result.last,
        nextPage: result.last ? undefined : result.number + 1,
      };
    },
    enabled: isEnabled,
    staleTime: 30_000,
    refetchOnMount: "always",
    retry: false,
  });

  return {
    items: queryResult.data?.items ?? [],
    hasNextPage: queryResult.data?.hasNextPage ?? false,
    isLoading: queryResult.isLoading,
    isError: queryResult.isError,
    error: queryResult.error,
    refetch: queryResult.refetch,
  };
};
