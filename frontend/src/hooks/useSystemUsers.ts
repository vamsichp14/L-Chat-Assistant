import axios from "axios";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  systemUsersApi,
  type CreateSystemUserRequest,
  type UpdateSystemUserRequest,
} from "@/services/api/systemUsers";
import type { SystemUser } from "@/models/usermodel";
import { useToast } from "@/hooks/use-toast";

export const systemUserQueryKeys = {
  all: ["system-users"] as const,

  detail: (id: number | string) =>
    ["system-users", id] as const,

  byUsername: (username: string) =>
    ["system-users", "by-username", username] as const,
};

interface UseSystemUsersOptions {
  enabled?: boolean;
}

export function useSystemUsers(options?: UseSystemUsersOptions) {
  return useQuery({
    queryKey: systemUserQueryKeys.all,
    queryFn: systemUsersApi.getAll,
    structuralSharing: false,
    staleTime: 5 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    retry: 1,
    enabled: options?.enabled ?? true,
  });
}

export function useSystemUser(
  id: number | string
) {
  return useQuery({
    queryKey: systemUserQueryKeys.detail(id),
    queryFn: () => systemUsersApi.getById(id),
    enabled:
      id !== null &&
      id !== undefined &&
      String(id).trim().length > 0,
    structuralSharing: false,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

/**
 * Resolves a SystemUser by Keycloak preferred_username via GET /sysusers
 * (list endpoint) followed by a case-insensitive client-side match.
 *
 * The direct GET /sysusers/{username} endpoint returns 404 in the current
 * environment and must not be used here.
 */
export function useSystemUserByUsername(username: string | null | undefined) {
  const normalized = username?.trim().toLowerCase() ?? "";
  return useQuery({
    queryKey: systemUserQueryKeys.byUsername(normalized),
    queryFn: () => systemUsersApi.resolveByUsername(normalized),
    enabled: normalized.length > 0,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

export function useCreateSystemUser() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (
      request: CreateSystemUserRequest
    ) => systemUsersApi.create(request),

    onSuccess: (createdSystemUser) => {
      try {
        queryClient.setQueryData<SystemUser[]>(
          systemUserQueryKeys.all,
          (currentSystemUsers) => {
            if (!currentSystemUsers) {
              return [createdSystemUser];
            }

            const alreadyExists =
              currentSystemUsers.some(
                (systemUser) =>
                  systemUser.id ===
                    createdSystemUser.id ||
                  systemUser.userName ===
                    createdSystemUser.userName
              );

            if (alreadyExists) {
              return currentSystemUsers.map(
                (systemUser) => {
                  const isCreatedUser =
                    systemUser.id ===
                      createdSystemUser.id ||
                    systemUser.userName ===
                      createdSystemUser.userName;

                  return isCreatedUser
                    ? createdSystemUser
                    : systemUser;
                }
              );
            }

            return [
              ...currentSystemUsers,
              createdSystemUser,
            ];
          }
        );

        if (createdSystemUser.id !== undefined) {
          queryClient.setQueryData<SystemUser>(
            systemUserQueryKeys.detail(
              createdSystemUser.id
            ),
            createdSystemUser
          );
        }
      } catch (cacheError) {
        console.warn(
          "System User was created, but the local cache could not be synchronized.",
          cacheError
        );
      }

      toast({
        title: "System user created",
        description:
          "The system user was created successfully.",
      });
    },

    onError: (error: unknown) => {
      let description =
        "The system user could not be created. Please try again.";

      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

        if (error.code === "ECONNABORTED") {
          description =
            "The create request took longer than expected. Check whether the user was created before trying again.";
        } else if (status === 409) {
          description =
            "A system user with this username already exists.";
        } else if (status === 400) {
          description =
            "The system user details are invalid, or the email address is already in use.";
        } else if (status === 401) {
          description =
            "Your session has expired. Please sign in again.";
        } else if (status === 403) {
          description =
            "You do not have permission to create system users.";
        } else {
          const responseData = error.response?.data;

          if (
            typeof responseData === "object" &&
            responseData !== null &&
            "message" in responseData &&
            typeof responseData.message === "string" &&
            responseData.message.trim().length > 0
          ) {
            description = responseData.message;
          }
        }
      } else if (
        error instanceof Error &&
        error.message.trim().length > 0
      ) {
        description = error.message;
      }

      toast({
        title: "Unable to create system user",
        description,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateSystemUser() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (
      request: UpdateSystemUserRequest
    ) => systemUsersApi.update(request),

    onSuccess: (updatedSystemUser) => {
      try {
        queryClient.setQueryData<SystemUser[]>(
          systemUserQueryKeys.all,
          (currentSystemUsers) => {
            if (!currentSystemUsers) {
              return [updatedSystemUser];
            }

            const updatedUserExists =
              currentSystemUsers.some(
                (systemUser) =>
                  systemUser.id ===
                    updatedSystemUser.id ||
                  systemUser.userName ===
                    updatedSystemUser.userName
              );

            if (!updatedUserExists) {
              return [
                ...currentSystemUsers,
                updatedSystemUser,
              ];
            }

            return currentSystemUsers.map(
              (systemUser) => {
                const isUpdatedUser =
                  systemUser.id ===
                    updatedSystemUser.id ||
                  systemUser.userName ===
                    updatedSystemUser.userName;

                return isUpdatedUser
                  ? updatedSystemUser
                  : systemUser;
              }
            );
          }
        );

        if (updatedSystemUser.id !== undefined) {
          queryClient.setQueryData<SystemUser>(
            systemUserQueryKeys.detail(
              updatedSystemUser.id
            ),
            updatedSystemUser
          );
        }
      } catch (cacheError) {
        console.warn(
          "System User was updated, but the local cache could not be synchronized.",
          cacheError
        );
      }

      toast({
        title: "System user updated",
        description:
          "The system user was updated successfully.",
      });
    },

    onError: (error: unknown) => {
      let description =
        "The system user could not be updated. Please try again.";

      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

        if (error.code === "ECONNABORTED") {
          description =
            "The update took longer than expected. The backend may still have completed it, so refresh and verify the user before retrying.";
        } else if (status === 400) {
          description =
            "The updated system user details are invalid.";
        } else if (status === 401) {
          description =
            "Your session has expired. Please sign in again.";
        } else if (status === 403) {
          description =
            "You do not have permission to update system users.";
        } else if (status === 404) {
          description =
            "The system user could not be found.";
        } else if (status === 409) {
          description =
            "The username or email address is already in use.";
        } else {
          const responseData = error.response?.data;

          if (
            typeof responseData === "object" &&
            responseData !== null &&
            "message" in responseData &&
            typeof responseData.message === "string" &&
            responseData.message.trim().length > 0
          ) {
            description = responseData.message;
          }
        }
      } else if (
        error instanceof Error &&
        error.message.trim().length > 0
      ) {
        description = error.message;
      }

      toast({
        title: "Unable to update system user",
        description,
        variant: "destructive",
      });
    },
  });
}
export function useDeleteSystemUser() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

    return useMutation({
    mutationFn: (id: number) =>
      systemUsersApi.delete(id),

    onSuccess: (_, deletedId) => {
      try {
        queryClient.setQueryData<SystemUser[]>(
          systemUserQueryKeys.all,
          (currentSystemUsers) => {
            if (!currentSystemUsers) {
              return [];
            }

            return currentSystemUsers.filter(
              (systemUser) =>
                systemUser.id !== deletedId
            );
          }
        );
      } catch (cacheError) {
        console.warn(
          "System User was deleted, but the local cache could not be synchronized.",
          cacheError
        );
      }

      toast({
        title: "System user deleted",
        description:
          "The system user was deleted successfully.",
      });
    },

    onError: (error: unknown) => {
      let description =
        "The system user could not be deleted. Please try again.";

      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

        if (status === 409) {
          description =
            "The system user could not be found.";
        } else if (status === 401) {
          description =
            "Your session has expired. Please sign in again.";
        } else if (status === 403) {
          description =
            "You do not have permission to delete system users.";
        } else if (status === 500) {
          description =
            "An internal server error occurred while deleting the system user.";
        } else {
          const responseData = error.response?.data;

          if (
            typeof responseData === "object" &&
            responseData !== null &&
            "message" in responseData &&
            typeof responseData.message === "string" &&
            responseData.message.trim().length > 0
          ) {
            description = responseData.message;
          }
        }
      } else if (
        error instanceof Error &&
        error.message.trim().length > 0
      ) {
        description = error.message;
      }

      toast({
        title: "Unable to delete system user",
        description,
        variant: "destructive",
      });
    },
  });
}