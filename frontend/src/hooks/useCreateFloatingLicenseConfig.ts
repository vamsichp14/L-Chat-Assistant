import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  floatingLicenseConfigsApi,
  type FloatingLicenseConfigCreateRequest,
  type FloatingLicenseConfigListItem,
} from "@/services/api/floatingLicenseConfigs";

// Matches the first element of infiniteFLCSearchKeys.search() — keeps this file
// free of a circular import while staying consistent with the established key convention.
const FLC_SEARCH_KEY_PREFIX = "floating-license-config-search" as const;

export function useCreateFloatingLicenseConfig() {
  const queryClient = useQueryClient();

  return useMutation<
    FloatingLicenseConfigListItem,
    Error,
    FloatingLicenseConfigCreateRequest
  >({
    mutationFn: (request) => floatingLicenseConfigsApi.create(request),

    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [FLC_SEARCH_KEY_PREFIX],
      });
    },
  });
}
