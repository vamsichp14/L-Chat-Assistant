package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.ProfileAuthorization;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;



/**
 * The Interface IProfileAuthorizationRepository.
 */
@SuppressWarnings("PMD.TooManyMethods")
public interface IprofileAuthorizationRepository extends JpaRepository<ProfileAuthorization, Long> {

    /**
     * Find by product profile id and profile role id and feature id.
     *
     * @param profileId the profile id
     * @param profileRoleId the profile role id
     * @param featureId the feature id
     * @return the profile authorization
     */
    ProfileAuthorization findByProductProfileIdAndProfileRoleIdAndFeatureId(long profileId, long profileRoleId,
            long featureId);

    /**
     * Find by profile role id.
     *
     * @param profileRoleId the profile role id
     * @return the list
     */
    List<ProfileAuthorization> findByProfileRoleId(long profileRoleId);

    /**
     * Find by feature version id.
     *
     * @param featureVersionId the feature version id
     * @return the list
     */
    List<ProfileAuthorization> findByFeatureVersionId(long featureVersionId);

    /**
     * Find by product profile id and profile role id.
     *
     * @param profileId the profile id
     * @param profileRoleId the profile role id
     * @return the list
     */
    List<ProfileAuthorization> findByProductProfileIdAndProfileRoleId(long profileId, long profileRoleId);

    /**
     * Find by profile role id and feature id.
     *
     * @param profileRoleId the profile role id
     * @param featureId the feature id
     * @return the list
     */
    List<ProfileAuthorization> findByProfileRoleIdAndFeatureId(long profileRoleId, long featureId);

    /**
     * Find by feature id and feature version id.
     *
     * @param featureId the feature id
     * @param featureVersionId the feature version id
     * @return the list
     */
    List<ProfileAuthorization> findByFeatureIdAndFeatureVersionId(long featureId, long featureVersionId);

    /**
     * Find by access level id and feature version id.
     *
     * @param accessLevelId the access level id
     * @param featureVersionId the feature version id
     * @return the list
     */
    List<ProfileAuthorization> findByAccessLevelIdAndFeatureVersionId(long accessLevelId, long featureVersionId);

    /**
     * Delete all without feature.
     */
    @Modifying
    @Query("delete FROM ProfileAuthorization p WHERE p.featureId NOT IN (SELECT id from Feature)")
    void deleteAllWithoutFeature();

    /**
     * Delete all without feature version.
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Transactional
    @Query("delete FROM ProfileAuthorization p WHERE p.featureVersionId NOT IN (SELECT id from FeatureVersion)")
    void deleteAllWithoutFeatureVersion();

    /**
     * Delete all without access level.
     */
    // assume that there are not access levels
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Transactional
    @Query("delete FROM ProfileAuthorization p WHERE p.accessLevelId <> -1 AND p.accessLevelId NOT IN (SELECT id from AccessLevel)")
    void deleteAllWithoutAccessLevel();

    /**
     * Delete by feature id and profile role id.
     *
     * @param featureId the feature id
     * @param profileRoleId the profile role id
     */
    @Modifying
    @Query(name = "deleteByFeatureAndProfile", value = "delete FROM ProfileAuthorization p WHERE p.featureId = :featureId AND p.profileRoleId IN :profileRoleId")
    void deleteByFeatureIdAndProfileRoleId(@Param("featureId") long featureId,
            @Param("profileRoleId") List<Long> profileRoleId);

    /**
     * Delete by feature id and product profile id.
     *
     * @param featureId the feature id
     * @param profileId the profile id
     */
    void deleteByFeatureIdAndProductProfileId(long featureId, long profileId);
    
    ProfileAuthorization findByFeatureIdAndProductProfileIdAndProfileRoleIdAndAccessLevelIdAndFeatureVersionId(long var1, long var3, long var5, long var7, long var9);

}
