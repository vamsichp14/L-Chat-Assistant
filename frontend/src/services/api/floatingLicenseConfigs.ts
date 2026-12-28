import type { FloatingLicenseConfig } from "@/models/usermodel";
import { apiClient } from "./apiConfig";
import { formatLegacyLicenseCutoffDate } from "./licenses";

export interface SpringPage<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface GetExpiringFloatingConfigsParams {
  filterType: "expiration" | "maintenance";
  cutoffDate: string | Date;
  systemUserId: number;
  page: number;
  size: number;
}

// ─── FLC Create (POST /flconfig) ─────────────────────────────────────────────

export interface FloatingLicenseConfigCreateRequest {
  groupId: number;
  productProfileId: number;
  profileRoleId: number;
  numberOfLicenses: number;
  maxCheckoutTimeInHours: number;
  availableForCheckout: boolean;
  expirationDate: string | null;
  maintenanceDate: string | null;
}

export interface FloatingLicenseConfigListItem {
  id: number;
  versionId: number;
  enabled: boolean;

  groupId: number;
  groupName: string;

  productProfileId: number;
  productProfileName: string;

  profileRoleId: number;
  profileRoleName: string;

  systemUserId: number | null;
  systemUserName: string | null;

  numberOfLicenses: number;
  numberOfOccupiedLicenses: number;
  maxCheckoutTimeInHours: number;
  availableForCheckout: boolean;

  expirationDate: string | null;
  maintenanceDate: string | null;
  createdDate: string | null;
  modifiedDate: string | null;
}

// ─────────────────────────────────────────────────────────────────────────────

const isSpringPage = <T>(value: unknown): value is SpringPage<T> => {
  return (
    value !== null &&
    typeof value === "object" &&
    Array.isArray((value as { content?: unknown }).content)
  );
};

export const floatingLicenseConfigsApi = {
  getExpiring: async (
    params: GetExpiringFloatingConfigsParams
  ): Promise<SpringPage<FloatingLicenseConfig>> => {
    if (!Number.isInteger(params.systemUserId) || params.systemUserId <= 0) {
      throw new Error("A valid LIMAS System User ID is required.");
    }

    const mode = params.filterType === "maintenance" ? "m" : "e";

    const cutoffDate = encodeURIComponent(
      formatLegacyLicenseCutoffDate(params.cutoffDate)
    );

    const response = await apiClient.get<SpringPage<FloatingLicenseConfig>>(
      `/flconfig/${mode}/${cutoffDate}/${params.systemUserId}`,
      {
        params: {
          page: params.page,
          size: params.size,
        },
      }
    );

    if (!isSpringPage<FloatingLicenseConfig>(response.data)) {
      throw new Error(
        "The Expiring Floating Configurations API returned an invalid page response."
      );
    }

    return response.data;
  },

  create: async (
    request: FloatingLicenseConfigCreateRequest
  ): Promise<FloatingLicenseConfigListItem> => {
    const response = await apiClient.post<FloatingLicenseConfigListItem>(
      "/flconfig",
      request
    );
    return response.data;
  },

  deleteOne: async (
    systemUserName: string,
    configurationId: number
  ): Promise<void> => {
    await apiClient.delete(
      `/flconfig/${encodeURIComponent(systemUserName)}/${configurationId}`
    );
  },
};
