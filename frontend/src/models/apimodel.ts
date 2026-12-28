import { SystemUser } from "./usermodel";

export class Profile {
  productProfile: ProductProfile;
  assignedUserCount: number;
  assignedLicenseCount: number;
  assignedFloatingLicenseCount: number;
  assignedSystemUsers: number;
  description: string;
}

export class ProductProfile {
  "@id": string;
  id: number;
  name: string;
  description: string;
  profileRoles: ProfileRole[];
  features: Feature[];
  profileAuthorizations: ProfileAuthorization[];
  floatingLicenseConfig: any[];
  licensePingbackTime: any;
  version: number;
  pingbackTimeEnabled: boolean;
  isCustomerConfig: boolean;
  uuid?: string;
}

export class ProfileRole {
  "@id": string;
  id: number;
  name: string;
  value: number;
  productProfileId: number;
}

export interface Feature {
  "@id"?: string;
  id?: string;
  versionTime?: string;
  name: string;
  stringId: string;
  parent?: Feature;
  children: Feature[];
  featureVersion?: FeatureVersion[];
  accessLevel?: AccessLevel[];
  isCustomerConfig?: boolean;
  usedInProfiles?: number;
  uuid?: string;
  description?: string;
}

// FeatureVersion Interface
export interface FeatureVersion {
  "@id"?: string;
  id?: string;
  version?: string;
  featureVersion: string;
  featureId?: string;
  updateFileReference?: null;
  size?: number;
  availableVersionDate?: null;
  uploadUpdates?: boolean;
  updateComment?: string;
  systemUser?: SystemUser;
  dataUpdate?: boolean;
}

// AccessLevel Interface
export interface AccessLevel {
  "@id"?: string;
  id?: string;
  version?: number;
  accessLevelName: string;
  accessLevelId?: number;
  featureId?: string;
}

// Root Data structure to encapsulate the entire JSON object
export interface RootFeatureData {
    feature: Feature | string;
    assignedProfiles: string[];
}

export class ProfileAuthorization {
  "@id"?: string;
  id?: number;
  productProfileId: number;
  profileRoleId: number;
  featureId: number;
  featureVersionId: number;
  accessLevelId: number;
}