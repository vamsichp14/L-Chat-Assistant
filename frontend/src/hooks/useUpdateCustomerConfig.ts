import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  serverLicensesApi,
  type UpdateCustomerConfigRequest,
} from "@/services/api/serverLicenses";
import {
  SERVER_LICENSES_QUERY_KEY,
  SERVER_LICENSES_RAW_QUERY_KEY,
} from "@/hooks/useServerLicenses";

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Mutation hook for PUT /cust — updates a Customer Configuration record.
 *
 * On success:
 *   - Invalidates the GET /cust query so the page re-fetches the updated list.
 *   - The caller is responsible for closing the Edit Customer panel.
 *
 * On failure:
 *   - The edit panel should remain open with the entered values preserved.
 *   - The caller receives the error via onError and can show an inline message.
 *
 * Usage:
 *   const mutation = useUpdateCustomerConfig();
 *   mutation.mutate(request, { onSuccess, onError });
 */
export function useUpdateCustomerConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateCustomerConfigRequest) =>
      serverLicensesApi.update(request),

    onSuccess: () => {
      // Invalidate both caches: mapped view model and raw records.
      void queryClient.invalidateQueries({ queryKey: SERVER_LICENSES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: SERVER_LICENSES_RAW_QUERY_KEY });
    },
  });
}
