import { useQuery } from '@tanstack/react-query';
import { userGroupsApi } from '@/services/api/userGroups';

interface UseUserGroupsOptions {
  enabled?: boolean;
}

/**
 * Fetches all User Groups from GET /usergroups.
 *
 * Uses the same query key as useGroups() — ["groups"] — so both hooks share
 * one React Query cache entry and one network request. Mounting both hooks
 * simultaneously on the same page does not issue a second GET /usergroups.
 *
 * Query options mirror useGroups() exactly:
 *   - structuralSharing: false  (Jackson @id back-references form cycles)
 *   - refetchOnMount: false     (5-minute staleTime is the freshness guard)
 *   - refetchOnWindowFocus: false (avoids silent refetch on tab-switch)
 */
export const useUserGroups = (options?: UseUserGroupsOptions) => {
  return useQuery({
    queryKey: ['groups'],
    queryFn: userGroupsApi.getAll,
    staleTime: 5 * 60 * 1000,
    structuralSharing: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    retry: 1,
    enabled: options?.enabled ?? true,
  });
};
