package com.kpit.limas.service.api;

import com.kpit.limas.dto.ReportDeletedConfigDto;
import com.kpit.limas.dto.ReportDeletedLicenseDto;
import com.kpit.limas.dto.ReportFloatingLicenseConfigDto;
import com.kpit.limas.dto.ReportFloatingLicenseDto;
import com.kpit.limas.service.dto.ApprovalScopeDto;

/**
 * Service contract for resolving the approval scope of the authenticated caller.
 */
public interface IapprovalScopeService {

    /**
     * Builds the approval scope for a SUPERUSER identified by their email address.
     * Returns enabled assigned Groups and assigned Product Profiles with their Profile Roles.
     *
     * @param email the System User email (equals userName in the database)
     * @return populated ApprovalScopeDto; never null
     */
    ApprovalScopeDto getScopeForSuperUser(String email);

    /**
     * Builds the unrestricted approval scope returned to ADMIN principals.
     *
     * @return ApprovalScopeDto with unrestricted=true, systemUserId=null, empty collections
     */
    ApprovalScopeDto getUnrestrictedScope();

    /**
     * Populates a ReportFloatingLicenseDto with the authenticated Super User's
     * server-verified scope: assigned enabled Group IDs, assigned Product Profile
     * entities, and assigned Profile Role entities.
     *
     * <p>Overwrites groupIds, productProfile, and profileRole on the DTO.
     * Existing optional filter fields (email, hardwareId, dates) are not modified.
     * Sets empty collections when the user is missing or has no assignments.
     *
     * @param dto   the filter DTO to populate in-place
     * @param email the authenticated user's email (equals userName in the database)
     */
    void populateFloatingLicenseScope(ReportFloatingLicenseDto dto, String email);

    /**
     * Populates a ReportDeletedLicenseDto with the authenticated Super User's
     * assigned group, profile, and role name collections so that the predicate
     * builder can enforce authorization scope server-side.
     *
     * <p>Reads the SystemUser record for the given email and sets
     * groupNames, productProfileNames, and profileRoleNames on the DTO.
     * Existing optional filter fields on the DTO are not modified.
     *
     * @param dto   the filter DTO to populate in-place
     * @param email the authenticated user's email (equals userName in the database)
     */
    void populateScopeNames(ReportDeletedLicenseDto dto, String email);

    /**
     * Populates a ReportDeletedLicenseDto for Deleted Floating License scope.
     * Sets groupIds (Long IDs for subquery), productProfileNames, and profileRoleNames
     * from the authenticated Super User's assignments.
     *
     * <p>Separate from populateScopeNames() because Deleted Floating Licenses resolve
     * Group scope via floatingLicenseConfigId → FloatingLicenseConfig.group.id,
     * not by matching Group names in the history row.
     *
     * @param dto   the filter DTO to populate in-place
     * @param email the authenticated user's email (equals userName in the database)
     */
    void populateDeletedFloatingLicenseScope(ReportDeletedLicenseDto dto, String email);

    /**
     * Populates a ReportFloatingLicenseConfigDto with the authenticated Super User's
     * server-verified scope: assigned enabled Group entities, assigned Product Profile entities,
     * and Profile Role entities belonging to those profiles.
     *
     * <p>Overwrites the DTO's group, productProfile, and profileRole collections.
     * Existing optional filter fields (dates, systemUser, availableForCheckout) are not modified.
     * Sets empty collections when the user or assignments cannot be resolved.
     *
     * @param dto   the filter DTO to populate in-place
     * @param email the authenticated user's email (equals userName in the database)
     */
    void populateFloatingConfigScope(ReportFloatingLicenseConfigDto dto, String email);

    /**
     * Populates a ReportDeletedConfigDto with the authenticated Super User's assigned
     * group, profile, and role name collections for Deleted Floating Configuration scope.
     *
     * <p>groupNames, productProfileNames, and profileRoleNames are overwritten with
     * server-verified assignments. The existing optional single-value groupName filter
     * is not modified.
     * Sets empty collections when the user or assignments cannot be resolved.
     *
     * @param dto   the filter DTO to populate in-place
     * @param email the authenticated user's email (equals userName in the database)
     */
    void populateDeletedFloatingConfigScope(ReportDeletedConfigDto dto, String email);
}
