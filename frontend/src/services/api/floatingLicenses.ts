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

interface FloatingLicenseProductProfile {
  id?: number;
  name?: string | null;
}

interface FloatingLicenseProfileRole {
  id?: number;
  name?: string | null;
}

export interface LegacyFloatingLicense {
  "@id"?: string;
  id?: number | string;
  userId?: number | string | null;
  productProfile?: FloatingLicenseProductProfile | string | null;
  expiringOn?: string | number | null;
  createdOn?: string | number | null;
  hardwareId?: string | null;
  profileRole?: FloatingLicenseProfileRole | string | null;
}

export type LegacyFloatingLicenseContentItem = LegacyFloatingLicense | string;

export interface FloatingLicensePageItem {
  id: string | number;
  userId: string;
  profileId: number | null;
  profileName: string;
  expirationDate: string | number | null;
  createdDate: string | number | null;
  hardwareId: string;
  roleId: number | null;
  roleName: string;
}

export interface GetExpiringFloatingLicensesParams {
  cutoffDate: string | Date;
  systemUserId: number;
  page: number;
  size: number;
}

const mapFloatingLicense = (
  item: LegacyFloatingLicenseContentItem
): FloatingLicensePageItem | null => {
  if (item === null || typeof item !== "object") {
    return null;
  }

  const profile =
    item.productProfile !== null && typeof item.productProfile === "object"
      ? item.productProfile
      : null;

  const role =
    item.profileRole !== null && typeof item.profileRole === "object"
      ? item.profileRole
      : null;

  const fallbackId = [
    String(item.userId ?? ""),
    item.hardwareId ?? "",
    String(item.expiringOn ?? ""),
    String(profile?.id ?? ""),
    String(role?.id ?? ""),
  ].join(":");

  return {
    id: item.id ?? item["@id"] ?? fallbackId,
    userId: String(item.userId ?? ""),
    profileId: profile?.id ?? null,
    profileName: profile?.name?.trim() ?? "Unknown profile",
    expirationDate: item.expiringOn ?? null,
    createdDate: item.createdOn ?? null,
    hardwareId: item.hardwareId?.trim() ?? "",
    roleId: role?.id ?? null,
    roleName: role?.name?.trim() ?? "Unknown role",
  };
};

const isSpringPage = <T>(value: unknown): value is SpringPage<T> => {
  return (
    value !== null &&
    typeof value === "object" &&
    Array.isArray((value as { content?: unknown }).content)
  );
};

export const floatingLicensesApi = {
  getExpiring: async (
    params: GetExpiringFloatingLicensesParams
  ): Promise<SpringPage<FloatingLicensePageItem>> => {
    if (!Number.isInteger(params.systemUserId) || params.systemUserId <= 0) {
      throw new Error("A valid LIMAS System User ID is required.");
    }

    if (!Number.isInteger(params.page) || params.page < 0) {
      throw new Error("The page number is invalid.");
    }

    if (!Number.isInteger(params.size) || params.size <= 0) {
      throw new Error("The page size is invalid.");
    }

    const formattedDate = formatLegacyLicenseCutoffDate(params.cutoffDate);
    const encodedDate = encodeURIComponent(formattedDate);

    const response = await apiClient.get<
      SpringPage<LegacyFloatingLicenseContentItem>
    >(`/flicense/ex/${encodedDate}/${params.systemUserId}`, {
      params: {
        page: params.page,
        size: params.size,
      },
    });

    const responseData: unknown = response.data;

    if (typeof responseData === "string" && responseData.trim() === "") {
      return {
        content: [],
        number: params.page,
        size: params.size,
        totalElements: 0,
        totalPages: 0,
        first: params.page === 0,
        last: true,
        numberOfElements: 0,
        empty: true,
      };
    }

    if (!isSpringPage<LegacyFloatingLicenseContentItem>(responseData)) {
      throw new Error(
        "The Floating Licenses API returned an invalid page response."
      );
    }

    const content = responseData.content
      .map(mapFloatingLicense)
      .filter((item): item is FloatingLicensePageItem => item !== null);

    return {
      ...responseData,
      content,
      numberOfElements: content.length,
    };
  },
};
