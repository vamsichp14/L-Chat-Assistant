import { ProductProfile, ProfileRole } from "./apimodel";

export interface User {
  id: number;
  versionTime: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  contact: string;
  local: string;
  userName: string;
  password: string;
  group: Group;
  hardwareIds: HardwareId[];
  licenses: License[];
  enabled: boolean;
  clientId: string;
  securityToken: SecurityToken | null;
    gdprConsent: GdprConsent | null;
  deliveryNote: string;
  uuid?: string;
}

export interface Group {
  "@id": string;
  id: number;
  name: string;
  comment: string;
  parent: Group | null;
  children: Group[];
  floatingLicenseConfigs: FloatingLicenseConfig[];
  enabled: boolean;
  isCustomerConfig: boolean;
  uuid?: string;
}

export interface FloatingLicenseConfig {
  "@id": string;
  id: number;
  versionId: number;
  enabled: boolean;
  expirationDate: string;
  maintenanceDate: string;
  createdDate: string;
  modifiedDate: string;
  group: string;
  productProfile: ProductProfile;
  profileRole: string;
  systemUser: SystemUser;
  numberOfLicenses: number;
  numberOfOccupiedLicenses: number;
  maxCheckoutTimeInHours: number;
  availableForCheckout: boolean;
  floatingLicenses: any[];
  floatingLicenseCheckoutConfigs: any[];
}

export interface SystemUserRole {
  id: number;
  name: "ADMIN_USER" | "SUPER_USER";
}

/**
 * A single entry in SystemUser.groups as returned by GET /sysusers.
 *
 * The backend can serialise the association in two ways depending on the
 * Jackson session-scope and whether the Group entity was already emitted:
 *   - Expanded object: { id, "@id"?, name? }  (first occurrence)
 *   - String reference: "/N"                   (back-reference to a prior "@id")
 *
 * Match expanded objects by numeric id; match string references by "@id".
 */
export interface SystemUserGroupReference {
  id: number;
  "@id"?: string;
  name?: string;
}

/**
 * A single entry in SystemUser.profiles as returned by GET /sysusers.
 *
 * Same serialisation rules as SystemUserGroupReference:
 *   - Expanded object: { id, "@id"?, name? }  (first occurrence in response)
 *   - String reference: "/N"                   (Jackson back-reference)
 *
 * Match expanded objects by numeric id; match string references by "@id".
 */
export interface SystemUserProfileReference {
  id: number;
  "@id"?: string;
  name?: string;
}

export interface SystemUser {
  "@id"?: string;
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  company?: string;
  contact?: any;
  local?: any;
  enabled?: boolean;
  id?: number;
  /** Each entry is either an expanded Group object or a Jackson string back-reference. */
  groups?: Array<string | SystemUserGroupReference>;
  /** Each entry is either an expanded Profile object or a Jackson string back-reference. */
  profiles?: Array<string | SystemUserProfileReference>;
  systemUserRole?: SystemUserRole | null;
  uuid?: string | null;
  isPrivate?: boolean;
  isDefault?: boolean;
  isCustomerConfig?: boolean;
}

export interface HardwareId {
  "@id": string;
  id: number;
  hardwareIdString: string;
  details?: string;
  hardwareId: string;
}

export interface License {
  "@id": string;
  id: number;
  hardwareId: HardwareId | null;
  user: User;
  expirationDate: string;
  maintenanceDate: string;
  enabled: boolean;
  productProfile: ProductProfile;
  profileRole: ProfileRole;
  createdDate: string;
  modifiedDate: string;
}

/**
 * Lightweight License shape returned by GET /users/f.
 *
 * The endpoint returns minimal productProfile ({ id, name }) and profileRole
 * ({ id, name }) to keep the paginated response small. Use
 * resolveFullProductProfile() to look up the complete ProductProfile from
 * the separately-loaded profiles query when needed (e.g. LicenseDialog).
 */
export interface LicenseSummary {
  id: number;
  expirationDate: string;
  maintenanceDate: string;
  enabled: boolean;
  hardwareId: { id: number; hardwareIdString: string; details?: string | null } | null;
  productProfile: { id: number; name: string };
  profileRole: { id: number; name: string } | null;
  user: { id: number };
}

/**
 * Lightweight User shape returned by GET /users/f.
 *
 * Licenses carry LicenseSummary (not full License), and the group is a flat
 * reference. Full User objects with nested License graphs come from
 * dedicated endpoints (getById, create, etc.).
 */
export interface UserSummary {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  enabled: boolean;
  contact: string;
  local: string;
  deliveryNote: string;
  group: { id: number; name: string };
  hardwareIds: HardwareId[];
  licenses: LicenseSummary[];
  gdprConsent: { status: string } | null;
  gdprConsentComments?: string | null;
}

export interface SecurityToken {
  "@id": string;
  id: number;
  versionTime: string;
  token: string;
  user: string;
}

export interface GdprConsent {
  "@id": string;
  id: number;
  versionTime: string;
  status: string;
  comments: any;
  user: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// License-request user creation — POST /users
//
// Intentionally excludes backend-generated fields:
//   id, versionTime, securityToken, clientId, uuid, @id on sub-objects.
// The password travels from the LicenseRequest payload directly into this
// struct and must never be logged, stored in state, or displayed in UI.
// ─────────────────────────────────────────────────────────────────────────────

export type GdprConsentStatusName = "PENDING" | "ACCEPTED" | "EXEMPTED";

export interface CreateLicenseUserRequest {
  userName: string | null;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  contact: string | null;
  local: string;
  password: string;
  enabled: boolean;
  deliveryNote: string | null;
  gdprConsent: {
    id: null;
    status: GdprConsentStatusName;
  };
  group: {
    id: number;
  };
  hardwareIds: Array<{
    id: null;
    hardwareId: string;
  }>;
  licenses: [];
}

// ─────────────────────────────────────────────────────────────────────────────
// License-request user update — PUT /users
//
// Intentionally excludes: @id, password, securityToken, clientId, uuid.
// Unknown reference shapes (hardwareId, profileRole, user on each License)
// are typed as `unknown` until backend investigation confirms the accepted
// Jackson reference format. Replace `unknown` fields when confirmed.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Flat, non-recursive representation of SecurityToken sent in PUT /users.
 *
 * Omits `"@id"` and `user` (back-reference to User) to prevent circular
 * serialization. The backend reads id and versionTime during update; token
 * is included as it may be validated server-side.
 */
export interface UpdateSecurityTokenRequest {
  id: number;
  versionTime: string;
  token: string;
}

/**
 * Flat Hardware ID reference sent in the PUT /users hardwareIds array.
 * Omits `"@id"` (Jackson identity marker) to prevent recursion.
 */
export interface HardwareIdRequest {
  id: number;
  hardwareId: string;
  details?: string | null;
}

/**
 * A single License assignment to include in the PUT /users body.
 *
 * `id`: License.java declares `private long id` (primitive) — Jackson
 * deserializes 0 as a new record. Do NOT use null; a Java primitive long
 * cannot hold null and will cause a 400 or mapping error.
 *
 * `user` is intentionally omitted — UserServiceImpl.update() overwrites it
 * with the persisted User. Including it would create a circular reference
 * (License → User → licenses[] → License).
 */
export interface LicenseAssignmentRequest {
  id: number;
  hardwareId: { id: number; hardwareId?: string } | null;
  productProfile: {
    id: number;
  };
  profileRole: { id: number } | null;
  expirationDate: number | string;
  maintenanceDate: number | string;
  enabled?: boolean;
  createdDate?: string | null;
  modifiedDate?: string | null;
}

/**
 * PUT /users payload for the license-request completion workflow.
 *
 * Carries the full user identity, the merged hardware ID list, and the
 * merged license list (existing + new assignments). The generic update()
 * method (which accepts the full User type) is left unchanged for existing
 * admin callers.
 *
 * `password`: preserved from the GET/POST user response — the backend
 *   UserServiceImpl.update() calls updatable.setPassword(e.getPassword()).
 *   Never log or display this value.
 *
 * `securityToken`: flattened to UpdateSecurityTokenRequest — omits the nested
 *   `user` back-reference that causes circular serialization.
 */
export interface UpdateLicenseUserRequest {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  company: string | null;
  contact: string | null;
  local: string | null;
  enabled: boolean;
  /** Preserved from GET/POST — required by UserServiceImpl.update(). Never log. */
  password: string;
  /** Flattened token — omits user back-reference. Backend reads id + versionTime. */
  securityToken: UpdateSecurityTokenRequest | null;
  group: {
    id: number;
  };
  hardwareIds: HardwareIdRequest[];
  licenses: LicenseAssignmentRequest[];
  gdprConsent: { id: number | null; status: string | null } | null;
  versionTime?: string | null;
  clientId?: string;
  deliveryNote?: string | null;
}

export interface ExpiringFloatingConfiguration {
  id: string;
  userGroupId: string;
  userGroupName: string;
  profileId: string;
  profileName: string;
  expirationDate: string;
  maintenanceDate: string;
}
