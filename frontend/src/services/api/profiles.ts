import { apiClient } from "./apiConfig";
import { Profile, ProfileRole } from "@/models/apimodel";

export interface PagedQueryParams {
  pageNumber?: number;
  pageSize?: number;
  name?: string;
}

class ProfileCreateDto {
  name: string = "";
  profileRoles: any[] = [];
  features: any[] = [];
  profileAuthorizations: any[] = [];
  assignedUserCount: number = 0;
  assignedLicenseCount: number = 0;
  "@id": string = "";
  description: string = "";
}

class ProfileEditDto {
  "@id": string;
  id: number;
  name: string;
  profileRoles: any[];
  features: any[];
  profileAuthorizations: any[];
  floatingLicenseConfig: any[];
  licensePingbackTime: any;
  version: number;
  pingbackTimeEnabled: boolean;
  isCustomerConfig: boolean;
  assignedUserCount: number;
  assignedLicenseCount: number;
  assignedFloatingLicenseCount: number;
  assignedSystemUsers: number;
}

export class AssociateFeatureDto {
  profileId: number;
  featureId: number;
  "@id"?: string;
}

export class AssociateAccessOrFeatureVersionDto {
  accessLevelEdit: number;
  accessLevelId: number;
  featureId: number;
  featureVersionId: number;
  id?: number;
  productProfileId: number;
  profileRoleId: number;
  versionEdit: number;
  "@id"?: string;
}

export const profilesApi = {
  getAll: async (params?: PagedQueryParams) => {
    const response = await apiClient.get<Profile[]>("/profiles", { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get<Profile>(`/profiles/${id}`);
    return response.data;
  },

  create: async (profile: Omit<Profile, "id">) => {
    const profileCreateDto = new ProfileCreateDto();
    profileCreateDto.name = profile.productProfile.name; //Create is only with name
    profileCreateDto.description = profile.productProfile.description;
    const response = await apiClient.post<Profile>(
      "/profiles",
      profileCreateDto
    );
    return response.data;
  },

  update: async (id: string, profile: Partial<Profile>) => {
    const profileEditDto = new ProfileEditDto();
    profileEditDto["id"] = profile.productProfile["id"];
    profileEditDto["name"] = profile.productProfile["name"];
    profileEditDto["description"] = profile.productProfile["description"];
    const response = await apiClient.put<Profile>(
      `/profiles/l`,
      profileEditDto
    );
    return response.data;
  },

  delete: async (id: string) => {
    await apiClient.delete(`/profiles/${id}`);
  },

  createRole: async (profileRole: Omit<ProfileRole, "id">) => {
    const response = await apiClient.post<ProfileRole>(
      "/profilerole",
      profileRole
    );
    return response.data;
  },

  updateRole: async (id: string, role: Partial<ProfileRole>) => {
    const response = await apiClient.put<ProfileRole>(`/profilerole`, role);
    return response.data;
  },

  deleteRole: async (id: string) => {
    await apiClient.delete(`/profilerole/${id}`);
  },

  associateFeature: async (
    associateProfile: Omit<AssociateFeatureDto, "id">
  ) => {
    const response = await apiClient.put<AssociateFeatureDto>(
      "/profiles/f/a",
      associateProfile
    );
    return response.data;
  },

  associateFeatureVersionOrAccessToRole: async (
    associateProfile: Omit<AssociateAccessOrFeatureVersionDto[], "id">
  ) => {
    const response = await apiClient.put<AssociateAccessOrFeatureVersionDto[]>(
      "/pauth/b",
      associateProfile
    );
    return response.data;
  },

  removeFeature: async (associateProfile: Omit<AssociateFeatureDto, "id">) => {
    const response = await apiClient.put<AssociateFeatureDto>(
      "/profiles/f/r",
      associateProfile
    );
    return response.data;
  },
};
