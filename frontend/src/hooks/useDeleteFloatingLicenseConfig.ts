import { useMutation, useQueryClient } from "@tanstack/react-query";
import { floatingLicenseConfigsApi } from "@/services/api/floatingLicenseConfigs";
import { floatingLicenseConfigurationsApi } from "@/services/api/floatingLicenseConfigurations";
import {
  SERVER_LICENSES_QUERY_KEY,
  SERVER_LICENSES_RAW_QUERY_KEY,
} from "@/hooks/useServerLicenses";

// The prefix matches the first element of floatingLicenseConfigSearchKeys.search().
// Using the literal string keeps this file free of a circular import while staying
// consistent with the established key convention.
const FLC_SEARCH_KEY_PREFIX = "floating-license-config-search" as const;

// Matches the unified query key shared by useUserGroups() and useGroups() —
// kept as a literal to avoid a circular import. Must stay in sync with the
// queryKey in useUserGroups.ts and useGroups.ts (both use ["groups"]).
const USER_GROUPS_QUERY_KEY = ["groups"] as const;

export function useDeleteFloatingLicenseConfig(systemUserName: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (configurationId: number) =>
      floatingLicenseConfigsApi.deleteOne(systemUserName, configurationId),

    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: USER_GROUPS_QUERY_KEY,
      });
      await queryClient.invalidateQueries({
        queryKey: [FLC_SEARCH_KEY_PREFIX],
      });
    },
  });
}

/**
 * Mutation hook for DELETE /flconfig/admin/{id} — Delete Floating License
 * Configuration from the ServerLicensing page (admin-scoped, ID-only).
 *
 * Distinct from useDeleteFloatingLicenseConfig above, which targets the
 * DELETE /flconfig/{systemUserName}/{id} endpoint used by the
 * FloatingLicenseConfigurations page. Do not merge the two — they call
 * different backend routes with different id semantics.
 *
 * No request body is sent. Expects HTTP 200 on success.
 *
 * On success invalidates:
 *   - GET /usergroups            (User Groups)
 *   - GET /cust view model       (ServerLicensing page cards)
 *   - GET /cust raw              (ServerLicensing PUT /cust payload source)
 *   - Floating License configuration search cache, if populated this session
 *
 * On failure caches are left untouched — the caller keeps the card and
 * selection, and shows an inline error.
 */
export function useDeleteFloatingLicenseConfigAdmin() {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, number>({
    mutationFn: (id) => floatingLicenseConfigurationsApi.removeAdmin(id),

    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: USER_GROUPS_QUERY_KEY,
      });
      await queryClient.invalidateQueries({
        queryKey: SERVER_LICENSES_QUERY_KEY,
      });
      await queryClient.invalidateQueries({
        queryKey: SERVER_LICENSES_RAW_QUERY_KEY,
      });
      await queryClient.invalidateQueries({
        queryKey: [FLC_SEARCH_KEY_PREFIX],
      });
    },
  });
}
