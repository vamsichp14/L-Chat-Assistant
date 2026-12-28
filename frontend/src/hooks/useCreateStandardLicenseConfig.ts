import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  standardLicenseConfigurationsApi,
  type SlcCreateRequest,
  type SlcRaw,
} from "@/services/api/standardLicenseConfigurations";
import {
  STANDARD_LICENSE_CONFIGURATIONS_QUERY_KEY,
} from "@/hooks/useStandardLicenseConfigurations";
import {
  SERVER_LICENSES_RAW_QUERY_KEY,
} from "@/hooks/useServerLicenses";
import type { CustomerConfigRaw } from "@/services/api/serverLicenses";

/**
 * Mutation hook for POST /slconfig — Create Standard License Configuration.
 *
 * On success:
 *   - Invalidates GET /slconfig (StandardLicenseConfigurations page cache).
 *   - Updates the raw GET /cust cache (SERVER_LICENSES_RAW_QUERY_KEY) locally
 *     via setQueryData — appends the new StandardLicenseConfig to the affected
 *     customer's array without triggering another GET /cust request.
 *   - The customer is identified using the SlcCreateRequest.customerConfig.id
 *     that was submitted — more reliable than parsing the Jackson-resolved
 *     response body, which may carry customer as a string ref.
 *   - The view-model (useServerLicenses select) re-derives automatically.
 *
 * On failure: no cache changes.
 */
export function useCreateStandardLicenseConfig() {
  const queryClient = useQueryClient();

  return useMutation<SlcRaw, Error, SlcCreateRequest>({
    mutationFn: (request) => standardLicenseConfigurationsApi.create(request),

    retry: false,

    onSuccess: (createdSlc, variables) => {
      // Invalidate the StandardLicenseConfigurations page cache.
      void queryClient.invalidateQueries({
        queryKey: STANDARD_LICENSE_CONFIGURATIONS_QUERY_KEY,
      });

      // Use the submitted customerConfig.id as the authoritative customer ID.
      // The POST response body's customer field may be a Jackson string ref
      // rather than a resolved object, so relying on variables is more robust.
      const customerId =
        typeof variables.customerConfig?.id === "number" &&
        variables.customerConfig.id > 0
          ? variables.customerConfig.id
          : null;

      if (customerId === null) {
        return;
      }

      // Guard against double-insertion if onSuccess fires more than once.
      const newId = createdSlc.id;

      // Append the new StandardLicenseConfig to the affected customer's array
      // in the raw cache without refetching. The view model re-derives via select.
      queryClient.setQueryData<CustomerConfigRaw[]>(
        SERVER_LICENSES_RAW_QUERY_KEY,
        (prev) => {
          if (!prev) return prev;
          return prev.map((c) => {
            if (c.id !== customerId) return c;
            // Deduplicate: skip if the returned ID is already in the array.
            const existing = c.standardLicenseConfigs ?? [];
            if (existing.some((s) => typeof s === "object" && s !== null && s.id === newId)) {
              return c;
            }
            return {
              ...c,
              standardLicenseConfigs: [
                ...existing,
                // SlcRaw is structurally compatible with StandardLicenseConfigRaw
                // for the fields consumed by mapCustomerConfig.
                createdSlc as unknown as NonNullable<CustomerConfigRaw["standardLicenseConfigs"]>[number],
              ],
            };
          });
        }
      );
    },
  });
}
