import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { groupsApi } from "@/services/api/groups";
import { useToast } from "@/hooks/use-toast";
import type { Group } from "@/models/usermodel";

interface UseGroupsOptions {
  enabled?: boolean;
}

export const useGroups = (options?: UseGroupsOptions) => {
  return useQuery({
    queryKey: ["groups"],
    queryFn: () =>
      groupsApi.getAll(),

    /*
     * The response is very large.
     * Keep it fresh for five minutes.
     */
    staleTime: 5 * 60 * 1000,

    /*
     * The Group object graph contains Jackson @id back-references which form
     * circular structures. React Query's default structural sharing recursively
     * walks the graph and overflows the call stack. Disable it here.
     */
    structuralSharing: false,

    /*
     * Do not refetch every time the page
     * or route mounts.
     */
    refetchOnMount: false,

    /*
     * Do not refetch whenever the browser
     * window regains focus.
     */
    refetchOnWindowFocus: false,

    retry: 1,

    enabled: options?.enabled ?? true,
  });
};

export const useGroup = (
  id: number
) => {
  return useQuery({
    queryKey: ["groups", id],
    queryFn: () =>
      groupsApi.getById(id),
    enabled: id > 0,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};

export const useCreateGroup = () => {
  const queryClient =
    useQueryClient();

  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: Group) =>
      groupsApi.create(data),

    onSuccess: (result) => {
      // Invalidate to trigger a background refetch for active queries.
      void queryClient.invalidateQueries({
        queryKey: ["groups"],
      });

      const isNew = result.status === 201;
      toast({
        title: isNew ? "Success" : "Already Exists",
        description: isNew
          ? "Group created successfully"
          : "A group with this name already exists under the selected parent.",
        variant: isNew ? "default" : "destructive",
      });
    },

    onError: (error: any) => {
      toast({
        title: "Error",
        description:
          error.response?.data?.message ||
          "Failed to create group",
        variant: "destructive",
      });
    },
  });
};

export const useUpdateGroup = () => {
  const queryClient =
    useQueryClient();

  const { toast } = useToast();

  return useMutation({
    mutationFn: ({
      id,
      group,
    }: {
      id: number;
      group: Partial<
        Omit<
          Group,
          "@id" | "id" | "children"
        >
      >;
    }) =>
      groupsApi.update(id, group),

    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["groups"],
      });

      void queryClient.invalidateQueries({
        queryKey: [
          "groups",
          variables.id,
        ],
      });

      toast({
        title: "Success",
        description:
          "Group updated successfully",
      });
    },

    onError: (error: any) => {
      toast({
        title: "Error",
        description:
          error.response?.data?.message ||
          "Failed to update group",
        variant: "destructive",
      });
    },
  });
};

export const useDeleteGroup = () => {
  const queryClient =
    useQueryClient();

  const { toast } = useToast();

  return useMutation({
    mutationFn: (
      id: number | string
    ) =>
      groupsApi.delete(id),

    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["groups"],
      });

      toast({
        title: "Success",
        description:
          "Group deleted successfully",
      });
    },

    onError: (error: any) => {
      toast({
        title: "Error",
        description:
          error.response?.data?.message ||
          "Failed to delete group",
        variant: "destructive",
      });
    },
  });
};
