import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, UsersQueryFilters } from '@/services/api/users';
import { useToast } from '@/hooks/use-toast';
import { User } from '@/models/usermodel';

const USERS_PAGE_SIZE = 20;

export interface UsersPageResponse {
  users: User[];
  currentPage: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  isFirst: boolean;
  isLast: boolean;
}

export const useUsers = (
  filters?: UsersQueryFilters & { isUnrestricted?: boolean },
  enabledOverride?: boolean,
) => {
  const page = filters?.page ?? 0;
  const size = filters?.size ?? USERS_PAGE_SIZE;

  const hasGroupId = !!filters?.groupId && filters.groupId !== "all";
  const hasGroupIds =
    Array.isArray(filters?.groupIds) && filters.groupIds.length > 0;
  const hasSearch =
    typeof filters?.search === "string" && filters.search.trim().length > 0;
  const isUnrestricted = filters?.isUnrestricted === true;
  const hasRequiredFilters = hasGroupId || hasGroupIds || hasSearch || isUnrestricted;

  const enabled =
    typeof enabledOverride === "boolean"
      ? enabledOverride
      : hasRequiredFilters;

  // Build a stable query key from sorted primitive values instead of using
  // the full filters object reference. A new object reference on every render
  // causes React Query to reset the query and drop cached data, which results
  // in isPending flipping back to true and skeletons reappearing.
  const stableQueryKey = [
    'users',
    page,
    size,
    isUnrestricted,
    hasGroupId ? filters!.groupId : null,
    hasGroupIds ? [...(filters!.groupIds!).sort()].join(',') : null,
    hasSearch ? filters!.search : null,
    filters?.hardwareId ?? null,
    filters?.profileId ?? null,
    filters?.expirationDate ?? null,
    filters?.maintenanceDate ?? null,
    filters?.roleId ?? null,
  ] as const;

  const queryResult = useQuery({
    queryKey: stableQueryKey,
    structuralSharing: false,
    enabled,
    retry: false,
    queryFn: async () => {
      const result = await usersApi.getPaginated({
        ...(filters ?? {}),
        page,
        size,
      });

      // Replace the current page records instead of appending infinite-scroll results.
      return {
        users: result.users,
        currentPage: result.number,
        pageSize: result.size,
        totalElements: result.totalElements,
        totalPages: result.totalPages,
        isFirst: result.first,
        isLast: result.last,
      } satisfies UsersPageResponse;
    },
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  return queryResult;
};

export const useUser = (id: string) => {
  return useQuery({
    queryKey: ['users', id],
    structuralSharing: false,
    queryFn: () => usersApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (user: Omit<User, 'id'>) => usersApi.create(user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: 'Success',
        description: 'User created successfully',
      });
    },
    onError: (error: any) => {
      console.error('Error creating user:', error);
      const detail =
        error.response?.data?.detail ??
        error.response?.data?.message ??
        (typeof error.response?.data === 'string'
          ? error.response.data
          : null) ??
        'Failed to create user';
      toast({
        title: 'Error',
        description: detail,
        variant: 'destructive',
      });
    },
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    // `silent` lets a caller defer the success toast until it has verified the
    // saved record (e.g. the User Group change in Edit User). Default: unchanged.
    mutationFn: ({ id, user }: { id: number; user: User; silent?: boolean }) =>
      usersApi.update(id, user),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['users', variables.id] });
      if (variables.silent) return;
      toast({
        title: 'Success',
        description: 'User updated successfully',
      });
    },
    onError: (error: any) => {
      console.error('Error creating user:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update user',
        variant: 'destructive',
      });
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id: number | string) => usersApi.delete(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: 'Success',
        description: 'User deleted successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to delete user',
        variant: 'destructive',
      });
    },
  });
};