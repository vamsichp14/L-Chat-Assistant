import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  standardLicenseConfigurationsApi,
  type SlcUpdateRequest,
  type SlcRaw,
} from "@/services/api/standardLicenseConfigurations";
import {
  STANDARD_LICENSE_CONFIGURATIONS_QUERY_KEY,
  STANDARD_LICENSE_CONFIGURATIONS_RAW_QUERY_KEY,
} from "@/hooks/useStandardLicenseConfigurations";
import {
  SERVER_LICENSES_QUERY_KEY,
  SERVER_LICENSES_RAW_QUERY_KEY,
} from "@/hooks/useServerLicenses";

/**
 * Mutation hook for PUT /slconfig — Update Standard License Configuration.
 *
 * On success invalidates:
 *   - GET /slconfig view model  (StandardLicenseConfigurations page)
 *   - GET /slconfig raw         (PUT /slconfig payload source)
 *   - GET /cust view model      (ServerLicensing page cards)
 *   - GET /cust raw             (ServerLicensing PUT /cust payload source)
 *
 * The caller is responsible for building the complete SlcUpdateRequest —
 * spreading the raw SlcRaw record and overwriting only the three editable
 * fields. No payload reduction is performed here.
 */
export function useUpdateStandardLicenseConfig() {
  const queryClient = useQueryClient();

  return useMutation<SlcRaw, Error, SlcUpdateRequest>({
    mutationFn: (request) => standardLicenseConfigurationsApi.update(request),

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
