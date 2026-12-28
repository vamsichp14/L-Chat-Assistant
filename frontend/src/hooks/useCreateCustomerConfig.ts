import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  serverLicensesApi,
  type CreateCustomerConfigRequest,
  type CustomerConfigRaw,
} from "@/services/api/serverLicenses";
import {
  SERVER_LICENSES_QUERY_KEY,
  SERVER_LICENSES_RAW_QUERY_KEY,
} from "@/hooks/useServerLicenses";

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Mutation hook for POST /cust — creates a new Customer Configuration record
 * (Add Customer inline panel on the ServerLicensing page).
 *
 * On success:
 *   - Invalidates the mapped (SERVER_LICENSES_QUERY_KEY) and raw
 *     (SERVER_LICENSES_RAW_QUERY_KEY) Server Licensing customer caches so the
 *     new customer appears from refreshed backend data.
 *   - The caller is responsible for selecting the new customer (by the
 *     returned id) and closing/resetting the Add Customer panel.
 *
 * On failure:
 *   - No cache invalidation — the panel stays open with entered values
 *     preserved, and the caller shows an inline error via onError.
 *
 * Usage:
 *   const mutation = useCreateCustomerConfig();
 *   mutation.mutate(request, { onSuccess, onError });
 */
export function useCreateCustomerConfig() {
  const queryClient = useQueryClient();

  return useMutation<CustomerConfigRaw, Error, CreateCustomerConfigRequest>({
    mutationFn: (request) => serverLicensesApi.createCustomer(request),

    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: SERVER_LICENSES_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: SERVER_LICENSES_RAW_QUERY_KEY });
    },
  });
}
