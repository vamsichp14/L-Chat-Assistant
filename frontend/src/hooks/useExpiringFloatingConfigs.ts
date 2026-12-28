import { useQuery } from "@tanstack/react-query";
import {
  floatingLicenseConfigsApi,
  type GetExpiringFloatingConfigsParams,
} from "@/services/api/floatingLicenseConfigs";
import { formatLegacyLicenseCutoffDate } from "@/services/api/licenses";

export const expiringFloatingConfigQueryKeys = {
  all: ["expiring-floating-configurations"] as const,

  page: (
    filterType: "expiration" | "maintenance",
    cutoffDate: string,
    systemUserId: number,
    size: number
  ) =>
    [
      ...expiringFloatingConfigQueryKeys.all,
      "page",
      filterType,
      cutoffDate,
      systemUserId,
      size,
    ] as const,
};

export interface UseExpiringFloatingConfigsOptions {
  filterType: "expiration" | "maintenance";
  cutoffDate: string | Date | null;
  systemUserId: number | null;
  size?: number;
  enabled?: boolean;
}

export const useExpiringFloatingConfigs = (
  options: UseExpiringFloatingConfigsOptions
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
    queryKey: expiringFloatingConfigQueryKeys.page(
      options.filterType,
      formattedCutoff,
      options.systemUserId ?? 0,
      size
    ),

    queryFn: () =>
      floatingLicenseConfigsApi.getExpiring({
        filterType: options.filterType,
        cutoffDate: options.cutoffDate!,
        systemUserId: options.systemUserId!,
        page: 0,
        size,
      } satisfies GetExpiringFloatingConfigsParams),

    enabled: queryEnabled,
    retry: false,
  });
};
