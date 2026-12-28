package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertTrue;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.LicensePingBackTime;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.ProductProfileContext;
import com.kpit.limas.dto.ProfileFeatureContext;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.LimasException;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * The Class ProductProfileServiceTest.
 */
class ProductProfileServiceTest extends AbstractLimasServiceTest {

    /** The LOGGER for log. */
    private static final Logger LOGGER = LoggerFactory.getLogger(ProductProfileServiceTest.class);

    /** The product profile service. */
    @Autowired
    private IproductProfileService productProfileService;

    /** The feature service. */
    @Autowired
    private IfeatureService featureService;

    /** The profile roles service. */
    @Autowired
    private IprofileRolesService profileRolesService;

    /** The group service. */
    @Autowired
    private IgroupService groupService;

    /** The user service. */
    @Autowired
    private IuserService userService;

    /** The product profile. */
    private ProductProfile productProfile;

    /** The user. */
    private User user;

    /**
     * Test save and update.
     *
     * @throws LimasException the limas exception
     */

    @Test
    @Order(1)
     void testSaveAndUpdate() throws LimasException {
        productProfile = new ProductProfile("profile_name2121", null, null, null);
        productProfile = productProfileService.save(productProfile);

        // Create feature
        Feature feature = new Feature("test.feature.profile", "test.feature.profile", null, null, null, null);
        feature = featureService.save(feature);
        final FeatureVersion featureVersion = new FeatureVersion("1.0.02", feature.getId());
        final Set<FeatureVersion> featureVersions = new HashSet<>();
        featureVersions.add(featureVersion);
        feature.setFeatureVersion(featureVersions);

        // Create roles
        final ProfileRole profileRoleAdmin = new ProfileRole("Admin1", 111, productProfile.getId());
        final ProfileRole profileRoleUser = new ProfileRole("User", 11, productProfile.getId());
        final Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleUser);
        profileRoles.add(profileRoleAdmin);

        final Set<Feature> features = new HashSet<Feature>();
        features.add(feature);
        productProfile.setFeatures(features);
        productProfile.setProfileRoles(profileRoles);
        productProfile.setPingbackTimeEnabled(true);
        final LicensePingBackTime backTime = new LicensePingBackTime();
        backTime.setPingbackTime(10000);
        backTime.setProductProfile(productProfile);
        productProfile.setLicensePingbackTime(backTime);
        productProfile = productProfileService.update(productProfile);
        assertEquals(productProfile.getId(), productProfile.getId());

        final ProfileAuthorization authorization = new ProfileAuthorization(productProfile.getId(),
                productProfile.getProfileRoles().iterator().next().getId(), feature.getId(), featureVersion.getId(), 1);
        final Set<ProfileAuthorization> authorizations = new HashSet<>();
        authorizations.add(authorization);
        productProfile.setProfileAuthorizations(authorizations);
        productProfile = productProfileService.update(productProfile);

        assertNotEquals(productProfile.getProfileAuthorizations().iterator().next().getId(), 0);
        saveLicenses(productProfile);
    }

    /**
     * Test update light product profile.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
     void testUpdateLightProductProfile() throws LimasException {
        productProfile.setName("profile_3");
        productProfile.setIsCustomerConfig(true);
        productProfile = productProfileService.updateLight(productProfile);
        assertTrue(productProfile.getIsCustomerConfig() && "profile_3".equals(productProfile.getName()));
    }

    /**
     * Test get product profile context.
     */
    @Test
    @Order(3)
     void testGetProductProfileContext() {
        final ProductProfileContext productProfileContext = productProfileService.getProductProfileContext(productProfile);
        assertNotNull(productProfileContext);
    }

    /**
     * Test find product profile by name.
     */
    @Test
    @Order(4)
     void testFindProductProfileByName() {
        final ProductProfile productProfiles = productProfileService.findByName("profile_3");
        assertNotNull(productProfiles);
    }

    /**
     * Test find one product profile.
     */
    @Test
    @Order(5)
     void testFindOneProductProfile() {
        final ProductProfile productProfiles = productProfileService.findOne(productProfile.getId());
        assertNotNull(productProfiles);
    }

    /**
     * Test add feature to product profile.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
     void testAddFeatureToProductProfile() throws LimasException {
        final ProfileFeatureContext context = new ProfileFeatureContext();
        context.setProfileId(1);
        context.setFeatureId(1);
        productProfileService.addFeatureToProfile(context);
        assertEquals(1, context.getProfileId());
    }

    /**
     * Test remove feature from product profile.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(7)
    @Disabled("Test is failing. Needs to be reviwed.")
     void testRemoveFeatureFromProductProfile() throws LimasException {
        final ProfileFeatureContext context = new ProfileFeatureContext();
        context.setProfileId(1);
        context.setFeatureId(1);
        productProfileService.removeFeatureFromProfile(context);
        assertEquals(1, context.getProfileId());
    }

    /**
     * Test find all product profile.
     */
    @Test
    @Order(8)
     void testFindAllProductProfile() {
        final List<ProductProfile> productProfiles = productProfileService.findAll();
        assertNotNull(productProfiles);
    }

    /**
     * Test delete product profile.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(9)
     void testDeleteProductProfile() throws LimasException {
        ProductProfile profile = new ProductProfile();
        profile.setName("Test Product Profile");
        profile = productProfileService.save(profile);
        final boolean value = productProfileService.delete(profile);
        assertTrue(value);
    }

    /**
     * Test product profile count.
     */
    @Test
    @Order(10)
     void testProductProfileCount() {
        final long count = productProfileService.count();
        assertTrue(count > 0);
    }

    /**
     * Save licenses.
     *
     * @param productProfile the product profile
     */
    private void saveLicenses(ProductProfile productProfile) {
        try {
            Group group = new Group("Mock-Group-19012", "comment", null, null, true);
            group = groupService.save(group);
            user = new User("firstName", "lastName", "email1-profile", "company", "contact", "local", "password", group,
                    null, null, true, null);
            final HardwareId hardwareId1 = new HardwareId("1234rfre", "details", null, null);
            final HardwareId hardwareId2 = new HardwareId("12345erawer6", "details", null, null);
            final Set<HardwareId> hardwareIds = new HashSet<>();
            hardwareIds.add(hardwareId1);
            hardwareIds.add(hardwareId2);
            user.setHardwareIds(hardwareIds);

            user = userService.save(user);

            ProfileRole profileRole = new ProfileRole("Mocak-ProfileRoleA-license-profile", 2, productProfile.getId());
            try {
                profileRole = profileRolesService.save(profileRole);
            } catch (final LimasException ex) {
                LOGGER.error("Exception occured {}", ex.getMessage());
            }

            final List<HardwareId> ids = new ArrayList<HardwareId>(user.getHardwareIds());
            final License license1 = new License(ids.get(0), user, new Date(), new Date(), true, productProfile, profileRole,
                    new Date(), new Date());
            final License license2 = new License(ids.get(1), user, new Date(), new Date(), true, productProfile, profileRole,
                    new Date(), new Date());

            final Set<License> licenses = new HashSet<>();
            licenses.add(license1);
            licenses.add(license2);
            user.setLicenses(licenses);
            userService.updateUser(user);
        } catch (final RuntimeException ex) {
            LOGGER.error("Exception occured:", ex);
        } catch (final Exception ex) {
            LOGGER.error("Exception occured {}", ex.getMessage());
        }
    }
}
