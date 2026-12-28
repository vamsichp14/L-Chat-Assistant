import { useQuery } from "@tanstack/react-query";

import {
  floatingLicensesApi,
  type GetExpiringFloatingLicensesParams,
} from "@/services/api/floatingLicenses";
import { formatLegacyLicenseCutoffDate } from "@/services/api/licenses";

export const expiringFloatingLicenseQueryKeys = {
  all: ["expiring-floating-licenses"] as const,

  page: (cutoffDate: string, systemUserId: number, size: number) =>
    [
      ...expiringFloatingLicenseQueryKeys.all,
      "page",
      cutoffDate,
      systemUserId,
      size,
    ] as const,
};

export interface UseExpiringFloatingLicensesOptions {
  cutoffDate: string | Date | null;
  systemUserId: number | null;
  size?: number;
  enabled?: boolean;
}

export const useExpiringFloatingLicenses = (
  options: UseExpiringFloatingLicensesOptions
) => {
  const size = options.size ?? 5;

  const formattedCutoff = options.cutoffDate
    ? formatLegacyLicenseCutoffDate(options.cutoffDate)
    : "";

  const hasValidSystemUserId =
    Number.isInteger(options.systemUserId) &&
    Number(options.systemUserId) > 0;

  const queryEnabled =
    options.enabled !== false &&
    formattedCutoff.length > 0 &&
    hasValidSystemUserId;

  return useQuery({
    queryKey: expiringFloatingLicenseQueryKeys.page(
      formattedCutoff,
      options.systemUserId ?? 0,
      size
    ),

    queryFn: () =>
      floatingLicensesApi.getExpiring({
        cutoffDate: options.cutoffDate!,
        systemUserId: options.systemUserId!,
        page: 0,
        size,
      } satisfies GetExpiringFloatingLicensesParams),

    enabled: queryEnabled,
    retry: false,
  });
};
