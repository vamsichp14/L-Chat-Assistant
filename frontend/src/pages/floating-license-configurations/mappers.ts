import type { FloatingLicenseConfig, Group } from "@/models/usermodel";
import type { ApprovalScopeGroup } from "@/services/api/approvalScope";
import type { FloatingLicenseConfigListItem } from "@/services/api/floatingLicenseConfigs";
import type { FloatingConfigGroupView, FloatingConfigurationView } from "./mockData";

/**
 * Recursively maps a production Group (from GET /usergroups) to the
 * FloatingConfigGroupView shape used by the group browser.
 *
 * configurationCount is set to null because the group-list endpoint does not
 * return per-group configuration counts. The group-classification filter must
 * treat null as unknown — never as zero.
 */
export function mapGroupToView(group: Group): FloatingConfigGroupView {
  return {
    id: group.id,
    name: group.name,
    parentId: group.parent?.id ?? null,
    children: group.children.map(mapGroupToView),
    configurationCount: null,
  };
}

/**
 * Maps a single ApprovalScopeGroup (from GET /approval-scope/current) to a
 * root-level FloatingConfigGroupView with no children.
 *
 * The approval-scope DTO provides only id + name. Parent-child relationships
 * are not available from this endpoint, so no hierarchy is invented.
 * configurationCount is null for the same reason as mapGroupToView.
 */
export function mapApprovalScopeGroupToView(
  group: ApprovalScopeGroup
): FloatingConfigGroupView {
  return {
    id: group.id,
    name: group.name,
    parentId: null,
    children: [],
    configurationCount: null,
  };
}

/**
 * Maps a FloatingLicenseConfig embedded in a Group (from GET /usergroups) to
 * the FloatingConfigurationView shape used by the cards and detail panel.
 *
 * profileRole is a Jackson @id back-reference string in the Group payload;
 * the role name is resolved from productProfile.profileRoles[] when possible.
 * features is [] — not available from the group endpoint.
 */
export function mapGroupConfigToView(
  cfg: FloatingLicenseConfig,
  group: Group
): FloatingConfigurationView {
  // Resolve profileRole: the field is either a numeric id object or a "@id" string.
  const resolvedRole =
    cfg.profileRole !== null &&
    typeof cfg.profileRole === "object"
      ? (cfg.profileRole as unknown as { id: number; name?: string })
      : null;

  const profileRoleId = resolvedRole?.id ?? 0;
  const profileRoleName =
    resolvedRole?.name ??
    cfg.productProfile.profileRoles?.find((r) => r.id === profileRoleId)?.name ??
    "";

  return {
    id: cfg.id,
    versionId: cfg.versionId,
    enabled: cfg.enabled,
    groupId: group.id,
    groupName: group.name,
    productProfileId: cfg.productProfile.id,
    productProfileName: cfg.productProfile.name,
    profileRoleId,
    profileRoleName,
    systemUserId: cfg.systemUser?.id ?? null,
    systemUserName: cfg.systemUser?.userName ?? null,
    numberOfLicenses: cfg.numberOfLicenses,
    numberOfOccupiedLicenses: cfg.numberOfOccupiedLicenses,
    maxCheckoutTimeInHours: cfg.maxCheckoutTimeInHours,
    availableForCheckout: cfg.availableForCheckout,
    expirationDate: cfg.expirationDate ?? null,
    maintenanceDate: cfg.maintenanceDate ?? null,
    createdDate: cfg.createdDate ?? null,
    modifiedDate: cfg.modifiedDate ?? null,
    features: [],
  };
}

/**
 * Maps a FloatingLicenseConfigListItem to the FloatingConfigurationView shape
 * used by the cards and detail panel. Kept for compatibility; prefer
 * mapGroupConfigToView for records sourced from GET /usergroups.
 *
 * features is set to [] — not available from this data source.
 */
export function mapListItemToView(
  item: FloatingLicenseConfigListItem
): FloatingConfigurationView {
  return {
    id: item.id,
    versionId: item.versionId,
    enabled: item.enabled,
    groupId: item.groupId,
    groupName: item.groupName,
    productProfileId: item.productProfileId,
    productProfileName: item.productProfileName,
    profileRoleId: item.profileRoleId,
    profileRoleName: item.profileRoleName,
    systemUserId: item.systemUserId,
    systemUserName: item.systemUserName,
    numberOfLicenses: item.numberOfLicenses,
    numberOfOccupiedLicenses: item.numberOfOccupiedLicenses,
    maxCheckoutTimeInHours: item.maxCheckoutTimeInHours,
    availableForCheckout: item.availableForCheckout,
    expirationDate: item.expirationDate,
    maintenanceDate: item.maintenanceDate,
    createdDate: item.createdDate,
    modifiedDate: item.modifiedDate,
    features: [],
  };
}
