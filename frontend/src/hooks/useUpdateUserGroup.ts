import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userGroupsApi } from "@/services/api/userGroups";
import type { Group } from "@/models/usermodel";
import {
  SERVER_LICENSES_RAW_QUERY_KEY,
} from "@/hooks/useServerLicenses";
import type { CustomerConfigRaw } from "@/services/api/serverLicenses";

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Mutation hook for PUT /usergroups — updates an existing User Group.
 *
 * Used by Create Floating License and Edit Floating License: the caller appends
 * a new FloatingLicenseConfig (id: null) to group.floatingLicenseConfigs and
 * sends the complete Group.
 *
 * On success:
 *   - Updates the ["groups"] cache locally with the returned Group object so
 *     subsequent Apply calls read the up-to-date floatingLicenseConfigs without
 *     a GET /usergroups refetch.
 *   - Updates the raw GET /cust cache (SERVER_LICENSES_RAW_QUERY_KEY) locally
 *     by replacing the matching userGroup entry in every CustomerConfigRaw
 *     that references this group — no GET /cust refetch triggered.
 *   - The view-model (useServerLicenses select) re-derives automatically.
 *
 * On failure:
 *   - Caches are not invalidated.
 *   - The caller receives the error via onError and shows an inline message.
 */
export function useUpdateUserGroup() {
  const queryClient = useQueryClient();

  return useMutation<Group, Error, Group>({
    mutationFn: (group) => userGroupsApi.update(group),

    retry: false,

    onSuccess: (updatedGroup) => {
      // Update the ["groups"] cache entry for this specific group so subsequent
      // Apply calls see the latest floatingLicenseConfigs without a network call.
      queryClient.setQueryData<Group[]>(
        ["groups"],
        (prev) => {
          if (!prev) return prev;
          const exists = prev.some((g) => g.id === updatedGroup.id);
          if (exists) {
            return prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g));
          }
          return [...prev, updatedGroup];
        }
      );

      // Update the raw /cust cache: replace the matching userGroup entry in any
      // CustomerConfigRaw that contains it. This surfaces the new floating config
      // card immediately without triggering GET /cust.
      queryClient.setQueryData<CustomerConfigRaw[]>(
        SERVER_LICENSES_RAW_QUERY_KEY,
        (prev) => {
          if (!prev) return prev;
          return prev.map((c) => {
            if (!Array.isArray(c.userGroups)) return c;
            const hasGroup = c.userGroups.some(
              (g) => typeof g === "object" && g !== null && g.id === updatedGroup.id
            );
            if (!hasGroup) return c;
            return {
              ...c,
              userGroups: c.userGroups.map((g) => {
                if (typeof g !== "object" || g === null || g.id !== updatedGroup.id) return g;
                // Cast: Group shape is a superset of CustomerConfigGroupRaw for the
                // fields read by mapCustomerConfig (id, name, floatingLicenseConfigs).
                return updatedGroup as unknown as typeof g;
              }),
            };
          });
        }
      );
    },
  });
}
