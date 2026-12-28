import axios from "axios";
import { apiClient } from "./apiConfig";

import type {
  Group,
  SystemUser,
} from "@/models/usermodel";
import type {
  ProductProfile,
} from "@/models/apimodel";

export interface SystemUserRoleRequest {
  id: number;
  name: "ADMIN_USER" | "SUPER_USER";
}

export interface SystemUserGroupRequest {
  id: number;
  name: string;
}

export interface SystemUserProfileRequest {
  id: number;
  name: string;
}

export interface CreateSystemUserRequest {
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  contact: string | null;
  local: string | null;
  password: string;
  enabled: boolean;
  groups: Group[] | SystemUserGroupRequest[];
  profiles: ProductProfile[] | SystemUserProfileRequest[];
  systemUserRole: SystemUserRoleRequest;
  isCustomerConfig: boolean;
  isPrivate: boolean;
  isDefault: boolean;
}

export interface UpdateSystemUserRequest
  extends Omit<
    CreateSystemUserRequest,
    "password"
  > {
  id: number;
  uuid?: string;
  password?: string;
}

interface SystemUserApiPayload {
  id?: number;
  uuid?: string;
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  contact: string | null;
  local: string | null;
  password?: string;
  enabled: boolean;
  groups: SystemUserGroupRequest[];
  profiles: SystemUserProfileRequest[];
  systemUserRole: SystemUserRoleRequest;
  isCustomerConfig: boolean;
  isPrivate: boolean;
  isDefault: boolean;
}

const SYSTEM_USER_MUTATION_TIMEOUT = 180_000;

const createApiPayload = (
  systemUser:
    | CreateSystemUserRequest
    | UpdateSystemUserRequest
): SystemUserApiPayload => {
  const groups = systemUser.groups.map((group) => ({
    id: group.id,
    name: group.name,
  }));

  const profiles = systemUser.profiles.map((profile) => ({
    id: profile.id,
    name: profile.name,
  }));

  const payload: SystemUserApiPayload = {
    userName: systemUser.userName,
    firstName: systemUser.firstName,
    lastName: systemUser.lastName,
    email: systemUser.email,
    company: systemUser.company,
    contact: systemUser.contact,
    local: systemUser.local,
    enabled: systemUser.enabled,
    groups,
    profiles,
    systemUserRole: {
      id: systemUser.systemUserRole.id,
      name: systemUser.systemUserRole.name,
    },
    isCustomerConfig: systemUser.isCustomerConfig,
    isPrivate: systemUser.isPrivate,
    isDefault: systemUser.isDefault,
  };

  if (
    typeof systemUser.password === "string" &&
    systemUser.password.length > 0
  ) {
    payload.password = systemUser.password;
  }

  if (
    "id" in systemUser &&
    typeof systemUser.id === "number"
  ) {
    payload.id = systemUser.id;
  }

  if (
    "uuid" in systemUser &&
    typeof systemUser.uuid === "string" &&
    systemUser.uuid.trim().length > 0
  ) {
    payload.uuid = systemUser.uuid;
  }

  return payload;
};

export const systemUsersApi = {
  getAll: async (): Promise<SystemUser[]> => {
    const response =
      await apiClient.get<SystemUser[]>("/sysusers");

    return Array.isArray(response.data)
      ? response.data
      : [];
  },

  getById: async (
    id: number | string
  ): Promise<SystemUser> => {
    const response =
      await apiClient.get<SystemUser>(`/sysusers/${id}`);

    return response.data;
  },

  create: async (
    systemUser: CreateSystemUserRequest
  ): Promise<SystemUser> => {
    const payload = createApiPayload(systemUser);

    const response =
      await apiClient.post<SystemUser>(
        "/sysusers",
        payload,
        {
          timeout: SYSTEM_USER_MUTATION_TIMEOUT,
        }
      );

    return response.data;
  },

  update: async (
    systemUser: UpdateSystemUserRequest
  ): Promise<SystemUser> => {
    const payload = createApiPayload(systemUser);

    const response =
      await apiClient.put<SystemUser>(
        "/sysusers",
        payload,
        {
          timeout: SYSTEM_USER_MUTATION_TIMEOUT,
        }
      );

    return response.data;
  },

    delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/sysusers/${id}`, {
      timeout: SYSTEM_USER_MUTATION_TIMEOUT,
    });
  },

  /**
   * Resolves a System User by exact Keycloak preferred_username match.
   *
   * Fetches all System Users via GET /sysusers and returns the first entry
   * whose userName matches the normalized (trimmed, lowercased) preferred_username.
   * Returns null when no match exists — never falls back to another user.
   *
   * Throws for 401, 403, 500, and network errors from getAll().
   */
  resolveByUsername: async (
    preferredUsername: string
  ): Promise<SystemUser | null> => {
    const normalizedUsername = preferredUsername.trim().toLowerCase();

    if (!normalizedUsername) {
      // No username to match — return null so callers can fall through to
      // the approval-scope path (Super User) or surface a descriptive error.
      return null;
    }

    const systemUsers = await systemUsersApi.getAll();

    return (
      systemUsers.find(
        (systemUser) =>
          systemUser.userName?.trim().toLowerCase() === normalizedUsername
      ) ?? null
    );
  },

  /**
   * Looks up a System User by their numeric database ID.
   *
   * Endpoint: GET /sysusers/i/{id}
   * Controller: SystemUserController @GetMapping("i/{id}")
   *
   * The controller branches on limas.entities.select.criteria:
   *   criteria=id   → systemUserService.findOne(long)  — numeric PK lookup (works)
   *   criteria=uuid → systemUserService.findByUuid(String) — always 404 for numeric IDs
   *
   * Used by the Edit Customer panel to resolve the assigned System User name
   * from the systemUserId stored in the CustomerConfig entity.
   *
   * Returns null for 404. Throws for 401, 403, 500, and network errors.
   */
  getByNumericId: async (id: number): Promise<SystemUser | null> => {
    try {
      const response = await apiClient.get<SystemUser>(`/sysusers/i/${id}`);
      return response.data ?? null;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },
};