package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.repository.IprofileAuthorizationRepository;
import com.kpit.limas.dto.ProfileUpdateDto;
import com.kpit.limas.dto.ProfileUpdateReportDto;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IprofileAuthorizationService;
import com.kpit.limas.service.api.impl.UpdateServiceImpl.UpdateStatus.Status;
import com.kpit.limas.service.exception.LimasException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.apache.commons.lang3.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class ProfileAuthorizationServiceImpl.
 */
@Service
@SuppressWarnings("PMD.TooManyMethods")
public class ProfileAuthorizationServiceImpl implements IprofileAuthorizationService {

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(ProfileAuthorizationServiceImpl.class);

    /** The Constant FEATURE_NOT_FOUND. */
    private static final String FEATURE_NOT_FOUND = "Feature not found";

    /** The Constant PROFILE_NOT_FOUND. */
    private static final String PROFILE_NOT_FOUND = "Profile not found";

    /** The Constant FEATURE_VERSION_NOT_FOUND. */
    private static final String FEATURE_VERSION_NOT_FOUND = "Feature Version not found";

    /** The Constant PROFILE_ROLE_NOT_FOUND. */
    private static final String PROFILE_ROLE_NOT_FOUND = "Profile Role not found";

    /** The profile authorization repository. */
    @Autowired
    IprofileAuthorizationRepository profileAuthorizationRepository;

    /** The profile service. */
    @Autowired
    IproductProfileService profileService;

    /** The feature service. */
    @Autowired
    IfeatureService featureService;

    /** The profile authorization service. */
    @Autowired
    IprofileAuthorizationService profileAuthorizationService;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<ProfileAuthorization> findAll() {
        return profileAuthorizationRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the profile authorization
     */
    @Override
    public ProfileAuthorization findOne(long id) {
        Optional<ProfileAuthorization> value = profileAuthorizationRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return profileAuthorizationRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the profile authorization
     * @throws LimasException the limas exception
     */
    @Override
    public ProfileAuthorization save(ProfileAuthorization e) throws LimasException {
        if (null == e || e.getId() != 0) {
            throw new LimasException("Invalid Object passed to save method" + e);
        }
        return profileAuthorizationRepository.save(e);
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public boolean delete(ProfileAuthorization e) throws LimasException {

        if (null == e || e.getId() == 0) {
            throw new LimasException("Invalid Object passed to delete method" + e);
        }
        try {
            e.setProductProfileId(0);
            profileAuthorizationRepository.delete(profileAuthorizationRepository.save(e));
        } catch (Exception ex) {

            throw new LimasException("Limas Exception while saving  {} " + ex.getMessage(), ex);
        }
        return true;

    }

    /**
     * Update.
     *
     * @param e the e
     * @return the profile authorization
     * @throws LimasException the limas exception
     */
    @Override
    public ProfileAuthorization update(ProfileAuthorization e) throws LimasException {
        Optional<ProfileAuthorization> value = profileAuthorizationRepository.findById(e.getId());
        ProfileAuthorization authorization = value.orElseThrow();
        authorization.setAccessLevelId(e.getAccessLevelId());
        authorization.setFeatureId(e.getFeatureId());
        authorization.setFeatureVersionId(e.getFeatureVersionId());
        authorization.setProductProfileId(e.getProductProfileId()); // this is really not needed
        authorization.setProfileRoleId(e.getProfileRoleId());
        return profileAuthorizationRepository.save(authorization);

    }

    /**
     * Find by feature id and feature version id.
     *
     * @param featureId        the feature id
     * @param featureVersionId the feature version id
     * @return the list
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRED)
    public List<ProfileAuthorization> findByFeatureIdAndFeatureVersionId(long featureId, long featureVersionId) {
        return profileAuthorizationRepository.findByFeatureIdAndFeatureVersionId(featureId, featureVersionId);
    }

    /**
     * Clean up.
     */
    @Override
    public void cleanUp() {
        profileAuthorizationRepository.deleteAllWithoutAccessLevel();
        profileAuthorizationRepository.deleteAllWithoutFeature();
        profileAuthorizationRepository.deleteAllWithoutFeatureVersion();
    }

    /**
     * Find by profile role id and feature id.
     *
     * @param profileRoleId the profile role id
     * @param featureId     the feature id
     * @return the list
     */
    @Override
    public List<ProfileAuthorization> findByProfileRoleIdAndFeatureId(long profileRoleId, long featureId) {
        return profileAuthorizationRepository.findByProfileRoleIdAndFeatureId(profileRoleId, featureId);
    }

    /**
     * Find by feature version id.
     *
     * @param featureVersionId the feature version id
     * @return the list
     */
    @Override
    public List<ProfileAuthorization> findByFeatureVersionId(long featureVersionId) {
        return profileAuthorizationRepository.findByFeatureVersionId(featureVersionId);
    }

    /**
     * Delete by feature id and profile role id.
     *
     * @param featureId     the feature id
     * @param profileRoleId the profile role id
     */
    @Override
    public void deleteByFeatureIdAndProfileRoleId(long featureId, List<Long> profileRoleId) {
        SLF4JLOGGER.debug("Deleting the PA when version is deleted and the feature has associated child features");
        profileAuthorizationRepository.deleteByFeatureIdAndProfileRoleId(featureId, profileRoleId);
    }

    /**
     * Update bulk.
     *
     * @param authorization the authorization
     * @return the list
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public List<ProfileAuthorization> updateBulk(List<ProfileAuthorization> authorization) throws LimasException {
        List<ProfileAuthorization> list = new ArrayList<>();
        for (ProfileAuthorization profileAuthorization : authorization) {
            if (profileAuthorization.getId() != 0) {
                list.add(update(profileAuthorization));
            } else {
                list.add(save(profileAuthorization));
            }
        }
        return list;
    }

    /**
     * Update profile role.
     *
     * @param updateDto the update dto
     * @return the profile update report dto
     * @throws LimasException the limas exception
     */
    public ProfileUpdateReportDto updateProfileRole(final ProfileUpdateDto updateDto) throws LimasException {

        ProductProfile profile = profileService.findByName(updateDto.getProfile());
        if (profile == null) {
            return createUpdateReport(updateDto, Status.FAILURE, PROFILE_NOT_FOUND);
        }
        Set<ProfileRole> profileRoles = profile.getProfileRoles();

        Optional<ProfileRole> profileRoleOptional = profileRoles.stream()
                .filter(pr -> pr.getName().equalsIgnoreCase(updateDto.getProfileRole())).findFirst();

        if (profileRoleOptional.isEmpty()) {
            return createUpdateReport(updateDto, Status.FAILURE, PROFILE_ROLE_NOT_FOUND);
        }

        Map<String, Feature> allFeaturesMap = new HashMap<>();
        Set<Feature> features = profile.getFeatures();

        for (Feature f : features) {
            allFeaturesMap.putAll(getAllFeaturesMap(f));
        }

        Feature feature = allFeaturesMap.get(updateDto.getFeatureId());
        if (feature == null) {
            return createUpdateReport(updateDto, Status.FAILURE, FEATURE_NOT_FOUND);
        }

        Set<FeatureVersion> featureVersions = feature.getFeatureVersion();
        Optional<FeatureVersion> featureVersionOptional = featureVersions.stream()
                .filter(pr -> pr.getFeatureVersion().equalsIgnoreCase(updateDto.getFeatureVersion())).findFirst();

        if (featureVersionOptional.isEmpty()) {
            return createUpdateReport(updateDto, Status.FAILURE, FEATURE_VERSION_NOT_FOUND);
        }

        ProfileAuthorization authorization = profileAuthorizationRepository
                .findByProductProfileIdAndProfileRoleIdAndFeatureId(profile.getId(), profileRoleOptional.get().getId(),
                        feature.getId());
        if (authorization == null) {
            authorization = new ProfileAuthorization();
            authorization.setProductProfileId(profile.getId());
            authorization.setProfileRoleId(profileRoleOptional.get().getId());
            authorization.setFeatureId(feature.getId());
            authorization.setAccessLevelId(-1);
        }

        authorization.setFeatureVersionId(featureVersionOptional.get().getId());
        profileAuthorizationRepository.save(authorization);

        return createUpdateReport(updateDto, Status.SUCCESS, StringUtils.EMPTY);
    }

    /**
     * Gets the all features map.
     *
     * @param feature the feature
     * @return the all features map
     */
    public Map<String, Feature> getAllFeaturesMap(final Feature feature) {
        Map<String, Feature> allFeaturesMap = new HashMap<>();
        List<Feature> childFeatures = new ArrayList<>();
        if (feature.getChildren() != null) {
            childFeatures.addAll(feature.getChildren());
        }
        if (!childFeatures.isEmpty()) {
            for (Feature childFeature : childFeatures) {
                allFeaturesMap.putAll(getAllFeaturesMap(childFeature));
            }
        }
        allFeaturesMap.put(feature.getStringId(), feature);

        return allFeaturesMap;
    }

    /**
     * Creates the update report.
     *
     * @param dto            the dto
     * @param status         the status
     * @param causeOfFailure the cause of failure
     * @return the profile update report dto
     */
    public ProfileUpdateReportDto createUpdateReport(final ProfileUpdateDto dto, final Status status,
            final String causeOfFailure) {
        final ProfileUpdateReportDto report = new ProfileUpdateReportDto();
        report.setFeatureId(dto.getFeatureId());
        report.setFeatureVersion(dto.getFeatureVersion());
        report.setStatus(status.getStatusCode());
        report.setProfile(dto.getProfile());
        report.setProfileRole(dto.getProfileRole());
        report.setCauseOfFailure(causeOfFailure);

        return report;
    }

    /**
     * Creates the profile authorization.
     *
     * @param profile          the profile
     * @param profileRole      the profile role
     * @param featureVersion   the feature version
     * @param featureAccessMap the feature access map
     * @return the boolean
     * @throws LimasException the exception
     */
    @Override
    public Boolean createProfileAuthorization(final Long profile, final Long profileRole, final String featureVersion,
            final Map<Long, Long> featureAccessMap) {

        for (Map.Entry<Long, Long> map : featureAccessMap.entrySet()) {
            Feature feature = featureService.findOne(map.getKey());

            feature.getFeatureVersion().stream().filter(p -> p.getFeatureVersion().equalsIgnoreCase(featureVersion))
                    .forEach(p -> {
                        boolean authAvailable = false;
                        List<ProfileAuthorization> list = findByProfileRoleIdAndFeatureId(profileRole, map.getKey());
                        for (ProfileAuthorization predicate : list) {
                            authAvailable = true;
                            predicate.setAccessLevelId(map.getValue());
                            try {
                                profileAuthorizationService.update(predicate);
                            } catch (LimasException e) {
                                SLF4JLOGGER.debug("update of profile Authoraization fails");
                            }
                        }
                        if (!authAvailable) {
                            long featureVersionId = p.getId();
                            ProfileAuthorization profileAuthorization = new ProfileAuthorization(profile, profileRole,
                                    map.getKey(), featureVersionId, map.getValue());
                            profileAuthorizationRepository.save(profileAuthorization);
                        }
                    });
        }
        return Boolean.TRUE;
    }
}
