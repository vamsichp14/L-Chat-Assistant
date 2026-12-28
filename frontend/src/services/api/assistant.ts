import { apiClient } from "./apiConfig";

export interface AssistantSummaryResponse {
  totalSystemUsers: number | null;
  enabledSystemUsers: number | null;
  disabledSystemUsers: number | null;
  totalUserGroups: number | null;
  totalProfiles: number | null;
  totalFloatingLicenses: number | null;
  totalStandardLicenses: number | null;
  generatedAt: string | null;
}

export interface AssistantNamedListResponse {
  resourceId?: number | null;
  subject: string;
  count: number;
  items: string[];
  truncated: boolean;
  generatedAt: string | null;
}

export interface AssistantUserStatusResponse {
  resourceId?: number | null;
  displayName: string;
  enabled: boolean;
  status: "ACTIVE" | "DISABLED" | string;
  role: string | null;
  generatedAt: string | null;
}

export interface AssistantLicenseItem {
  type: "STANDARD" | "FLOATING" | string;
  profileName: string | null;
  roleName: string | null;
  enabled: boolean;
  expirationDate: string | null;
}

export interface AssistantLicenseListResponse {
  resourceId?: number | null;
  subject: string;
  count: number;
  nearestExpirationDate: string | null;
  licenses: AssistantLicenseItem[];
  truncated: boolean;
  generatedAt: string | null;
}

export interface AssistantGroupUserEntry {
  displayName: string;
  enabled: boolean;
}

export interface AssistantGroupUsersResponse {
  resourceId?: number | null;
  groupName: string;
  totalUsers: number;
  users: AssistantGroupUserEntry[];
  truncated: boolean;
  generatedAt: string | null;
}

export const ASSISTANT_REQUEST_TIMEOUT_MS = 10_000;

/**
 * Strictly read-only GET API client for the LIMAS in-application assistant.
 * Reuses the shared apiClient so the active OIDC session and security headers
 * (Bearer / DPoP / PoP) are applied automatically without reading or storing tokens.
 */
export const assistantApi = {
  getSummary: async (): Promise<AssistantSummaryResponse> => {
    const response = await apiClient.get<AssistantSummaryResponse>(
      "/assistant/summary",
      { timeout: ASSISTANT_REQUEST_TIMEOUT_MS }
    );
    return response.data;
  },

  getUserGroups: async (username: string): Promise<AssistantNamedListResponse> => {
    const response = await apiClient.get<AssistantNamedListResponse>(
      `/assistant/users/${encodeURIComponent(username)}/groups`,
      { timeout: ASSISTANT_REQUEST_TIMEOUT_MS }
    );
    return response.data;
  },

  getUserProfiles: async (username: string): Promise<AssistantNamedListResponse> => {
    const response = await apiClient.get<AssistantNamedListResponse>(
      `/assistant/users/${encodeURIComponent(username)}/profiles`,
      { timeout: ASSISTANT_REQUEST_TIMEOUT_MS }
    );
    return response.data;
  },

  getUserStatus: async (username: string): Promise<AssistantUserStatusResponse> => {
    const response = await apiClient.get<AssistantUserStatusResponse>(
      `/assistant/users/${encodeURIComponent(username)}/status`,
      { timeout: ASSISTANT_REQUEST_TIMEOUT_MS }
    );
    return response.data;
  },

  getUserLicenses: async (username: string): Promise<AssistantLicenseListResponse> => {
    const response = await apiClient.get<AssistantLicenseListResponse>(
      `/assistant/users/${encodeURIComponent(username)}/licenses`,
      { timeout: ASSISTANT_REQUEST_TIMEOUT_MS }
    );
    return response.data;
  },

  getUserLicenseExpiry: async (username: string): Promise<AssistantLicenseListResponse> => {
    const response = await apiClient.get<AssistantLicenseListResponse>(
      `/assistant/users/${encodeURIComponent(username)}/license-expiry`,
      { timeout: ASSISTANT_REQUEST_TIMEOUT_MS }
    );
    return response.data;
  },

  getGroupUsers: async (groupName: string): Promise<AssistantGroupUsersResponse> => {
    const response = await apiClient.get<AssistantGroupUsersResponse>(
      `/assistant/groups/${encodeURIComponent(groupName)}/users`,
      { timeout: ASSISTANT_REQUEST_TIMEOUT_MS }
    );
    return response.data;
  },

  getExpiringLicenses: async (
    from: string,
    to: string
  ): Promise<AssistantLicenseListResponse> => {
    const response = await apiClient.get<AssistantLicenseListResponse>(
      "/assistant/licenses/expiring",
      {
        params: { from, to },
        timeout: ASSISTANT_REQUEST_TIMEOUT_MS,
      }
    );
    return response.data;
  },
};
