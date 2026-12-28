import { useQuery } from "@tanstack/react-query";
import {
  accountScopeApi,
  type AccountGroupSummary,
  type AccountGroupFull,
} from "@/services/api/accountScope";

// ─────────────────────────────────────────────────────────────────────────────
// Options
// ─────────────────────────────────────────────────────────────────────────────

interface UseAccountScopeUserGroupsOptions {
  enabled?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Summary hook
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetches the current account's scoped User Groups from
 * GET /account-scope/usergroups?view=summary.
 *
 * Returns a lightweight AccountGroupSummary[] with id, name, parentId and
 * childIds. Suitable for filter dropdowns, group selectors, and any consumer
 * that does not need floatingLicenseConfigs or full hierarchy objects.
 *
 * Independent query key — does NOT share the ["groups"] cache with
 * useGroups() or useUserGroups().
 */
export const useAccountScopeUserGroupsSummary = (
  options?: UseAccountScopeUserGroupsOptions
) => {
  return useQuery({
    queryKey: ["accountScope", "userGroups", "summary"],
    queryFn: () => accountScopeApi.getUserGroupsSummary(),
    staleTime: 5 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    retry: 1,
    enabled: options?.enabled ?? true,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// Full hook
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetches the current account's scoped User Groups from
 * GET /account-scope/usergroups?view=full.
 *
 * Returns the complete Group[] shape for pages that need floatingLicenseConfigs,
 * full parent/children objects, and all Group entity fields.
 *
 * Independent query key — does NOT share the ["groups"] cache with
 * useGroups() or useUserGroups().
 */
export const useAccountScopeUserGroupsFull = (
  options?: UseAccountScopeUserGroupsOptions
) => {
  return useQuery({
    queryKey: ["accountScope", "userGroups", "full"],
    queryFn: () => accountScopeApi.getUserGroupsFull(),
    staleTime: 5 * 60 * 1000,
    structuralSharing: false, // Group object graph contains Jackson @id cycles
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    retry: 1,
    enabled: options?.enabled ?? true,
  });
};