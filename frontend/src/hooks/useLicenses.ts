import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import {
  licensesApi,
  formatLegacyLicenseCutoffDate,
} from "@/services/api/licenses";
import type { ExpiringLicensePageItem, SpringPage } from "@/services/api/licenses";
import { useToast } from "@/hooks/use-toast";
import { License, User } from "@/models/usermodel";
import { usersApi, stripResponseIdentity } from "@/services/api/users";
import { apiClient } from "@/services/api/apiConfig";

export const useLicenses = (filters?: {
  profileId?: string;
  status?: string;
  hardwareId?: string;
  userId?: number;
  sortBy?: "expiration" | "maintenance";
  search?: string;
}) => {
  return useQuery({
    queryKey: ["licenses", filters],
    queryFn: () => licensesApi.getAll(filters),
    staleTime: 30000,
    refetchOnMount: "always",
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// Query Key Factory
//
// The cutoff date is normalised to the "MMMM d, yyyy" string so the key is
// stable regardless of whether the caller passed a Date object or an ISO
// string. filterType and systemUserId are part of the key so any change
// resets to page 0 automatically.
// ─────────────────────────────────────────────────────────────────────────────
export const expiringLicenseQueryKeys = {
  all: ["expiring-licenses"] as const,
  infinite: (
    filterType: string,
    cutoff: string,
    userId: number,
    size: number
  ) =>
    [
      ...expiringLicenseQueryKeys.all,
      "infinite",
      filterType,
      cutoff,
      userId,
      size,
    ] as const,
};

// ─────────────────────────────────────────────────────────────────────────────
// Hook options
// ─────────────────────────────────────────────────────────────────────────────
export interface UseExpiringLicensesOptions {
  filterType: "expiration" | "maintenance";
  /** ISO date string or Date. The hook normalises it for the query key. */
  cutoffDate: string | Date | null;
  /** Numeric LIMAS System User id. Hook is disabled when null or ≤ 0. */
  systemUserId: number | null;
  size?: number;
  enabled?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// useExpiringLicensesInfinite
//
// Fetches pages from GET /license/{mode}/{cutoffDate}/{systemUserId}.
// Search and client-side filtering are intentionally NOT passed as query
// params — the legacy backend does not support them. The component applies
// search against the fully-aggregated, deduplicated list in a useMemo.
//
// TEMPORARY (page-0 diagnostic mode): infinite scroll is disconnected until
// page-0 data is confirmed to display correctly. Size is fixed at 5 so
// response graphs remain manageable during diagnosis. Restore useInfiniteQuery
// and increase size once Expiration + Maintenance page-0 both render real rows.
// ─────────────────────────────────────────────────────────────────────────────
export const useExpiringLicensesInfinite = (
  options: UseExpiringLicensesOptions
) => {
  // TEMPORARY: use size=5 during page-0 diagnosis.
  const size = 5;

  // Normalise the cutoff to the legacy date string for a stable query key.
  // Falls back to empty string when cutoffDate is null (hook disabled anyway).
  const normalizedCutoff = (() => {
    if (!options.cutoffDate) return "";
    try {
      return formatLegacyLicenseCutoffDate(options.cutoffDate);
    } catch {
      return "";
    }
  })();

  const isEnabled =
    options.enabled !== false &&
    options.cutoffDate !== null &&
    normalizedCutoff !== "" &&
    options.systemUserId !== null &&
    options.systemUserId > 0;

  // TEMPORARY: useQuery (page 0 only) — infinite scroll disconnected for diagnosis.
  // Replace with the useInfiniteQuery block below once page-0 renders correctly.
  const result = useQuery<SpringPage<ExpiringLicensePageItem>, Error>({
    queryKey: expiringLicenseQueryKeys.infinite(
      options.filterType,
      normalizedCutoff,
      options.systemUserId ?? 0,
      size
    ),

    queryFn: () =>
      licensesApi.getExpiring({
        filterType: options.filterType,
        cutoffDate: options.cutoffDate!,
        systemUserId: options.systemUserId!,
        page: 0,
        size,
      }),

    enabled: isEnabled,
    staleTime: 30_000,
    refetchOnMount: "always",
    retry: false,
  });

  // Wrap the single-page result in the same shape the dashboard expects from
  // useInfiniteQuery so no changes are needed in SystemUserDashboard.tsx.
  return {
    data: result.data
      ? { pages: [result.data] }
      : undefined,
    isLoading: result.isLoading,
    isError: result.isError,
    error: result.error,
    // Infinite-scroll stubs — all disabled during diagnosis.
    isFetchingNextPage: false,
    hasNextPage: false,
    fetchNextPage: () => Promise.resolve(),
    refetch: result.refetch,
  };

  /* RESTORE FOR INFINITE SCROLL — replace the block above with this:
  return useInfiniteQuery<
    SpringPage<ExpiringLicensePageItem>,
    Error,
    { pages: SpringPage<ExpiringLicensePageItem>[] },
    ReturnType<typeof expiringLicenseQueryKeys.infinite>,
    number
  >({
    queryKey: expiringLicenseQueryKeys.infinite(
      options.filterType,
      normalizedCutoff,
      options.systemUserId ?? 0,
      size
    ),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      licensesApi.getExpiring({
        filterType: options.filterType,
        cutoffDate: options.cutoffDate!,
        systemUserId: options.systemUserId!,
        page: pageParam,
        size,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.number + 1,
    enabled: isEnabled,
    staleTime: 30_000,
    refetchOnMount: "always",
  });
  */
};

// ─────────────────────────────────────────────────────────────────────────────
// Existing CRUD hooks — unchanged
// ─────────────────────────────────────────────────────────────────────────────

export const useLicense = (userId: number, licenseId: string) => {
  return useQuery({
    queryKey: ["licenses", userId, licenseId],
    queryFn: () => licensesApi.getById(userId, licenseId),
    enabled: !!userId && !!licenseId,
  });
};

export const useCreateLicense = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({
      userId,
      license,
    }: {
      userId: number;
      license: Omit<License, "id">;
    }) => licensesApi.create(userId, license),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["licenses"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast({
        title: "Success",
        description: "License created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to create license",
        variant: "destructive",
      });
    },
  });
};

export const useUpdateLicense = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({
      userId,
      licenseId,
      license,
    }: {
      userId: number;
      licenseId: string;
      license: Partial<License>;
    }) => licensesApi.update(userId, licenseId, license),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["licenses"] });
      queryClient.invalidateQueries({
        queryKey: ["licenses", variables.userId, variables.licenseId],
      });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast({
        title: "Success",
        description: "License updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to update license",
        variant: "destructive",
      });
    },
  });
};

export const useDeleteLicense = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({
      userId,
      licenseId,
    }: {
      userId: number;
      licenseId: number;
    }) => licensesApi.delete(userId, licenseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["licenses"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast({
        title: "Success",
        description: "License deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to delete license",
        variant: "destructive",
      });
    },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// useExtendLicenseDates
//
// Fetches the full User by email (GET /users/{email}), builds a minimal
// License-only PUT /users payload containing only the root `id` and the
// complete `licenses` array (with updated dates on the target license).
//
// The raw GET response (~456 KB) is never submitted. Instead, each License
// is mapped to the same controlled shape already accepted by the Edit License
// flow: { id, expirationDate, maintenanceDate, enabled, hardwareId, productProfile,
//        profileRole, user: { id } }.
//
// The backend UserServiceImpl detects licenseOnlyUpdate = true when email and
// group are absent, so User scalar fields are preserved and only the submitted
// License dates are persisted.
// ─────────────────────────────────────────────────────────────────────────────

export interface ExtendLicenseDatesInput {
  userId: number;
  email: string;
  licenseId: number;
  expirationDate: number;
  maintenanceDate: number;
}

interface MinimalLicenseRequest {
  id: number;
  expirationDate: number | string;
  maintenanceDate: number | string;
  enabled: boolean;
  hardwareId: { id: number };
  productProfile: { id: number };
  profileRole: { id: number } | null;
  user: { id: number };
}

export const useExtendLicenseDates = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: ExtendLicenseDatesInput) => {
      const user = await usersApi.getByEmail(input.email);

      if (!user) {
        throw new Error("The license user could not be found.");
      }

      const licenses = Array.isArray(user.licenses) ? user.licenses : [];

      const targetIndex = licenses.findIndex((l) => l.id === input.licenseId);
      if (targetIndex === -1) {
        throw new Error("The selected license could not be found for this user.");
      }

      // Build minimal License payload, preserving all existing License IDs
      // so the backend does not interpret missing IDs as deletions.
      const mappedLicenses: MinimalLicenseRequest[] = licenses.map((l) => {
        const isTarget = l.id === input.licenseId;

        return {
          id: l.id,
          expirationDate: isTarget ? input.expirationDate : l.expirationDate,
          maintenanceDate: isTarget ? input.maintenanceDate : l.maintenanceDate,
          enabled: l.enabled,
          hardwareId: { id: l.hardwareId?.id ?? 0 },
          productProfile: { id: l.productProfile?.id },
          profileRole: l.profileRole?.id != null ? { id: l.profileRole.id } : null,
          user: { id: user.id },
        };
      });

      const payload: Record<string, unknown> = {
        id: user.id,
        licenses: mappedLicenses,
      };

      const sanitizedPayload = stripResponseIdentity(payload);

      const serializedPayload = JSON.stringify(sanitizedPayload);
      console.debug(
        "Extend Dates payload size",
        new Blob([serializedPayload]).size
      );

      if (serializedPayload.includes('"@id"')) {
        throw new Error(
          "Extend Dates payload contains response-only @id"
        );
      }

      const response = await apiClient.put<User>(`/users`, sanitizedPayload);
      return response.data;
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["users"] }),
        queryClient.invalidateQueries({ queryKey: ["expiring-licenses-by-groups"] }),
      ]);
    },
  });
};
