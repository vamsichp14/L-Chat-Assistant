import { useMutation, useQueryClient } from "@tanstack/react-query";

import { serverLicensesApi } from "@/services/api/serverLicenses";
import {
  SERVER_LICENSES_RAW_QUERY_KEY,
} from "@/hooks/useServerLicenses";
import type { CustomerConfigRaw } from "@/services/api/serverLicenses";

/**
 * Mutation hook for DELETE /cust/{id} — Delete Customer Configuration.
 *
 * Proven legacy flow: send DELETE /cust/{id} directly, with no pre-deletion
 * of User Groups or Floating Licenses. The backend handles cascade cleanup.
 *
 * No request body is sent. Expects HTTP 200 on success.
 *
 * On success removes the deleted customer from the raw GET /cust cache
 * (SERVER_LICENSES_RAW_QUERY_KEY) via setQueryData — no refetch, no
 * invalidation, no additional API call. The view-model array returned by
 * useServerLicenses() is re-derived automatically from the updated raw cache
 * via React Query's select mechanism.
 *
 * On failure caches are left untouched. No retry is attempted.
 */
export function useDeleteCustomerConfig() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, number>({
    mutationFn: (id) => serverLicensesApi.deleteCustomer(id),

    retry: false,

    onSuccess: (_data, deletedId) => {
      // Remove the deleted customer from the raw cache. The view-model array
      // (useServerLicenses select) is re-derived automatically — no separate
      // setQueryData call needed for the view-model key.
      queryClient.setQueryData<CustomerConfigRaw[]>(
        SERVER_LICENSES_RAW_QUERY_KEY,
        (prev) => (prev ? prev.filter((c) => c.id !== deletedId) : prev)
      );
    },
  });
}
