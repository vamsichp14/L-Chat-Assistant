import { useMutation, useQueryClient } from "@tanstack/react-query";

import { standardLicenseConfigurationsApi } from "@/services/api/standardLicenseConfigurations";
import {
  STANDARD_LICENSE_CONFIGURATIONS_QUERY_KEY,
  STANDARD_LICENSE_CONFIGURATIONS_RAW_QUERY_KEY,
} from "@/hooks/useStandardLicenseConfigurations";
import {
  SERVER_LICENSES_QUERY_KEY,
  SERVER_LICENSES_RAW_QUERY_KEY,
} from "@/hooks/useServerLicenses";

/**
 * Mutation hook for DELETE /slconfig/{id} — Delete Standard License Configuration.
 *
 * No request body is sent. Expects HTTP 200 on success.
 *
 * On success invalidates:
 *   - GET /slconfig view model  (StandardLicenseConfigurations page)
 *   - GET /slconfig raw         (PUT /slconfig payload source)
 *   - GET /cust view model      (ServerLicensing page cards)
 *   - GET /cust raw             (ServerLicensing PUT /cust payload source)
 *
 * On failure caches are left untouched — the caller keeps the card and
 * selection, and shows an inline error.
 */
export function useDeleteStandardLicenseConfig() {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, number>({
    mutationFn: (id) => standardLicenseConfigurationsApi.remove(id),

    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: STANDARD_LICENSE_CONFIGURATIONS_QUERY_KEY,
      });
      await queryClient.invalidateQueries({
        queryKey: STANDARD_LICENSE_CONFIGURATIONS_RAW_QUERY_KEY,
      });
      await queryClient.invalidateQueries({
        queryKey: SERVER_LICENSES_QUERY_KEY,
      });
      await queryClient.invalidateQueries({
        queryKey: SERVER_LICENSES_RAW_QUERY_KEY,
      });
    },
  });
}
