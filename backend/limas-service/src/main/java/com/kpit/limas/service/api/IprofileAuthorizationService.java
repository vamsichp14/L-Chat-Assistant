package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dto.ProfileUpdateDto;
import com.kpit.limas.dto.ProfileUpdateReportDto;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import java.util.Map;

/**
 * The Interface IProfileAuthorizationService.
 */
public interface IprofileAuthorizationService extends IgenericService<ProfileAuthorization, Long> {

    /**
     * Find by feature id and feature version id.
     *
     * @param featureId the feature id
     * @param featureVersionId the feature version id
     * @return the list
     */
    List<ProfileAuthorization> findByFeatureIdAndFeatureVersionId(long featureId, long featureVersionId);

    /**
     * Find by profile role id and feature id.
     *
     * @param profileRoleId the profile role id
     * @param featureId the feature id
     * @return the list
     */
    List<ProfileAuthorization> findByProfileRoleIdAndFeatureId(long profileRoleId, long featureId);

    /**
     * Find by feature version id.
     *
     * @param featureVersionId the feature version id
     * @return the list
     */
    List<ProfileAuthorization> findByFeatureVersionId(long featureVersionId);

    /**
     * Delete by feature id and profile role id.
     *
     * @param featureId the feature id
     * @param profileRoleId the profile role id
     */
    void deleteByFeatureIdAndProfileRoleId(long featureId, List<Long> profileRoleId);

    /**
     * Clean up.
     */
    void cleanUp();

    /**
     * Update bulk.
     *
     * @param authorization the authorization
     * @return the list
     * @throws LimasException the limas exception
     */
    List<ProfileAuthorization> updateBulk(List<ProfileAuthorization> authorization) throws LimasException;

    /**
     * Update profile role.
     *
     * @param profileUpdatedto the profile updatedto
     * @return the profile update report dto
     * @throws LimasException the limas exception
     */
    ProfileUpdateReportDto updateProfileRole(ProfileUpdateDto profileUpdatedto) throws LimasException;

    /**
     * Creates the profile authorization.
     *
     * @param profile the profile
     * @param profileRole the profile role
     * @param featureVersion the feature version
     * @param featureAccessMap the feature access map
     * @return the boolean
     */
    Boolean createProfileAuthorization(final Long profile, final Long profileRole, final String featureVersion,
            final Map<Long, Long> featureAccessMap);
}
