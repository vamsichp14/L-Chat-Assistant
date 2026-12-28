import { useQuery } from "@tanstack/react-query";
import { profilesApi, type PagedQueryParams } from "@/services/api/profiles";
import type { Profile } from "@/models/apimodel";

type UseProfilesOptions = PagedQueryParams & {
  enabled?: boolean;
};

/**
 * Shared hook for loading profiles with optional pagination.
 * Filters out malformed entries lacking a product profile id.
 */
export const useProfiles = ({
  enabled = true,
  pageNumber = 1,
  pageSize = 50,
  name,
}: UseProfilesOptions = {}) => {
  return useQuery({
    queryKey: ["profiles", pageNumber, pageSize, name],
    queryFn: async (): Promise<Profile[]> => {
      const response = await profilesApi.getAll({
        pageNumber,
        pageSize,
        name,
      });

      return response.filter(
        (profile) => !!profile.productProfile?.id
      );
    },
    structuralSharing: false,
    enabled,
    staleTime: 30_000,
    refetchOnMount: false,
  });
};

