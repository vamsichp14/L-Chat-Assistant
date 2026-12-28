package com.kpit.limas.service.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dto.ProfileUpdateDto;
import com.kpit.limas.dto.ProfileUpdateReportDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IprofileAuthorizationService;
import com.kpit.limas.service.exception.LimasException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * The Class ProfileAuthorizationServiceTest.
 */
class ProfileAuthorizationServiceTest extends AbstractLimasServiceTest {

    /** The profile auth service. */
    @Autowired
    private IprofileAuthorizationService profileAuthService;

    /** The prod prof service. */
    @Autowired
    private IproductProfileService prodProfService;

    /** The feature service. */
    @Autowired
    private IfeatureService featureService;

    /** The profile authorization. */
    private ProfileAuthorization profileAuthorization;
    
    private  ProductProfile productProfile;
    
    private ProfileRole profileRole;
    
    private Feature feature;
    
    private AccessLevel accessLevel;

  
    /**
     * Test save profile authorization.
     *
     * @throws LimasException the limas exception
     */
    @Disabled("Failing due to recent MSSQL driver updates.  Investigating compatibility and will re-enable once resolved.")
    @Test
    @Order(1)
    void testSaveProfileAuthorization() throws LimasException {
        productProfile = new ProductProfile("Profile-ProfileAuthorizationTest", null, null, null);
        productProfile = prodProfService.save(productProfile);

        profileRole = new ProfileRole("Role-ProfileAuthorizationTest", 1, productProfile.getId());
        Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRole);
        productProfile.setProfileRoles(profileRoles);

        feature = new Feature("Feature-ProfileAuthorizationTest", "Feature-Parent-ProfileAuthorizationTest",
                null, null, null, null);
        feature = featureService.save(feature);

        Set<Feature> features = new HashSet<>();
        features.add(feature);
        productProfile.setFeatures(features);

        productProfile = prodProfService.update(productProfile);

        FeatureVersion featureVersion1 = new FeatureVersion("1.1.1", feature.getId());
        FeatureVersion featureVersion2 = new FeatureVersion("1.1.2", feature.getId());
        Set<FeatureVersion> featureVersions = new HashSet<>();
        featureVersions.add(featureVersion1);
        featureVersions.add(featureVersion2);
        feature.setFeatureVersion(featureVersions);
        accessLevel = new AccessLevel();
        accessLevel.setAccessLevelName("accessLevelName");
        accessLevel.setAccessLevelId(0);
        accessLevel.setFeatureId(feature.getId());
        Set<AccessLevel> accessLevels = new HashSet<>();
        accessLevels.add(accessLevel);
        feature.setAccessLevel(accessLevels);
        feature = featureService.update(feature);

        Iterator<FeatureVersion> iteratorFeatVer = feature.getFeatureVersion().iterator();

        ProfileAuthorization authorization1 = new ProfileAuthorization(productProfile.getId(),
                productProfile.getProfileRoles().iterator().next().getId(), feature.getId(),
                iteratorFeatVer.next().getId(), feature.getAccessLevel().iterator().next().getId());
        authorization1 = profileAuthService.save(authorization1);
        Set<ProfileAuthorization> profileAuthorizations = new HashSet<>();
        profileAuthorizations.add(authorization1);
        productProfile.setProfileAuthorizations(profileAuthorizations);
        productProfile = prodProfService.update(productProfile);

        assertTrue(productProfile.getProfileAuthorizations().size() > 0);
        assertTrue(productProfile.getProfileAuthorizations().iterator().next().getId() > 0);
    }


    /**
     * Test find by feature id and feature version id of profile authorization.
     */
    @Test
    @Order(2)
        void testFindByFeatureIdAndFeatureVersionIdOfProfileAuthorization() {
        profileAuthorization = profileAuthService.findAll().get(0);
        List<ProfileAuthorization> profileAuthorizations = profileAuthService.findByFeatureIdAndFeatureVersionId(
                profileAuthorization.getFeatureId(), profileAuthorization.getFeatureVersionId());
        assertTrue(!profileAuthorizations.isEmpty());
        assertEquals(profileAuthorizations.get(0).getFeatureId(), profileAuthorization.getFeatureId());
        assertEquals(profileAuthorizations.get(0).getFeatureVersionId(), profileAuthorization.getFeatureVersionId());
    }

    /**
     * Test find by profile role id and feature id of P rofile authorization.
     */
    @Test
    @Order(3)
        void testFindByProfileRoleIdAndFeatureIdOfProfileAuthorization() {
        List<ProfileAuthorization> profileAuthorizations = profileAuthService.findByProfileRoleIdAndFeatureId(
                profileAuthorization.getProfileRoleId(), profileAuthorization.getFeatureId());
        assertTrue(!profileAuthorizations.isEmpty());
        assertEquals(profileAuthorizations.get(0).getFeatureId(), profileAuthorization.getFeatureId());
        assertEquals(profileAuthorizations.get(0).getProfileRoleId(), profileAuthorization.getProfileRoleId());
    }

    /**
     * Test find by feature version id.
     */
    @Test
    @Order(4)
        void testFindByFeatureVersionId() {
        List<ProfileAuthorization> profileAuthorizations = profileAuthService
                .findByFeatureVersionId(profileAuthorization.getFeatureVersionId());
        assertTrue(!profileAuthorizations.isEmpty());
        assertEquals(profileAuthorizations.get(0).getFeatureVersionId(), profileAuthorization.getFeatureVersionId());
    }


    /**
     * Test update bulk profile auth.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(5)
        void testUpdateBulkProfileAuth() throws LimasException {
        List<ProfileAuthorization> profileAuthorizations = new ArrayList<>();
        profileAuthorization.setFeatureId(100);
        profileAuthorizations.add(profileAuthorization);
        profileAuthorization = profileAuthService.updateBulk(profileAuthorizations).get(0);
        assertEquals(100, profileAuthorization.getFeatureId());
    }
    

    /**
     * Test find one profile auth by id.
     */
    @Test
    @Order(6)
        void testFindOneProfileAuthById() {
        ProfileAuthorization profileAuthorizations = profileAuthService.findOne(profileAuthorization.getId());
        assertEquals(profileAuthorization.getProductProfileId(), profileAuthorizations.getProductProfileId());
        
    }

    /**
     * Test find count of profile authorization.
     */
    @Test
    @Order(7)
        void testFindCountOfProfileAuthorization() {
        long count = profileAuthService.count();
        assertEquals(1, count);
    }

 
    /**
     * Test save profile authorization null.
     */
    @Disabled("Failing due to recent MSSQL driver updates.  Investigating compatibility and will re-enable once resolved.")
    @Test 
    @Order(8)
        void testSaveProfileAuthorizationNull() {
        try {
            profileAuthService.save(null);
        } catch (LimasException e) {
            assertThat(e).isInstanceOf(LimasException.class).hasMessage("Invalid Object passed to save method");

        }
    }
    
    /**
     * Test update profile role of auth.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(9)
    void testUpdateProfileRoleOfAuth() throws LimasException {
        ProfileUpdateDto updateDto = new ProfileUpdateDto();
        updateDto.setProfile("Profile-ProfileAuthorizationTest");
        updateDto.setProfileRole("Role-ProfileAuthorizationTest");
        updateDto.setFeatureId("Feature-Parent-ProfileAuthorizationTest");
        updateDto.setFeatureVersion("1.1.1");
        ProfileUpdateReportDto updatedProfile = profileAuthService.updateProfileRole(updateDto);
        assertEquals(updatedProfile.getFeatureId(), updateDto.getFeatureId());
        
    }
    
    /**
     * Test create profile authorization junit.
     */
    @Disabled("Failing due to recent MSSQL driver updates.  Investigating compatibility and will re-enable once resolved.")
    @Test
    @Order(10)
    void testCreateProfileAuthorizationJunit() {
        Map<Long, Long> featureAccessMap = new HashMap<>();
        featureAccessMap.put(feature.getId(), accessLevel.getAccessLevelId());
        boolean result = profileAuthService.createProfileAuthorization(productProfile.getId(), profileRole.getId(), "1.1.1", featureAccessMap);
        assertEquals(true, result);
    }
    

    /**
     * Test delete profile auth.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(11)
        void testDeleteProfileAuth() throws LimasException {
        boolean isDeleted = profileAuthService.delete(profileAuthorization);
        assertTrue(isDeleted);
    }
}
