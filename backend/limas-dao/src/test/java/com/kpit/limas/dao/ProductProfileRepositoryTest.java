package com.kpit.limas.dao;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.repository.IfeatureRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Set;
import org.junit.Assert;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

/**
 * The Class ProductProfileRepositoryTest.
 */
@DataJpaTest
 class ProductProfileRepositoryTest {

    /** The feature repository. */
    private final IfeatureRepository featureRepository;
    
    /** The product profile repository. */
    private final IproductProfileRepository productProfileRepository;

    /**
     * Instantiates a new product profile repository test.
     *
     * @param featureRepository the feature repository
     * @param productProfileRepository the product profile repository
     */
    @Autowired
    ProductProfileRepositoryTest(final IfeatureRepository featureRepository,
            final IproductProfileRepository productProfileRepository) {
        this.productProfileRepository = productProfileRepository;
        this.featureRepository = featureRepository;
    }

    /**
     * Test profile repository.
     */
    @Test
     void testProfileRepository() {
        ProductProfile productProfile = new ProductProfile("profile_name", null, null, null);
        productProfile = productProfileRepository.save(productProfile);

        // Create feature
        Feature feature = new Feature("test.feature.profile", "test.feature.profile", null, null, null, null);
        feature = featureRepository.save(feature);
        FeatureVersion featureVersion = new FeatureVersion("1.0.02", feature.getId());
        Set<FeatureVersion> featureVersions = new HashSet<FeatureVersion>();
        featureVersions.add(featureVersion);
        feature.setFeatureVersion(featureVersions);
        feature = featureRepository.save(feature);

        // Create roles
        ProfileRole profileRoleAdmin = new ProfileRole("Admin1", 111, productProfile.getId());
        ProfileRole profileRoleUser = new ProfileRole("User", 11, productProfile.getId());
        Set<ProfileRole> profileRoles = new HashSet<>();
        profileRoles.add(profileRoleUser);
        profileRoles.add(profileRoleAdmin);

        Set<Feature> features = new HashSet<>();
        features.add(feature);

        // fetch already persisted ProductProfile
        ProductProfile productProfileOld = productProfileRepository.findById(productProfile.getId());
        productProfileOld.setFeatures(features);
        productProfileOld.setProfileRoles(profileRoles);

        productProfileOld = productProfileRepository.save(productProfileOld);
        Assert.assertEquals(productProfileOld.getId(), productProfile.getId());

        ProfileAuthorization authorization = new ProfileAuthorization();
        authorization.setProductProfileId(productProfileOld.getId());
        authorization.setProfileRoleId(productProfileOld.getProfileRoles().iterator().next().getId());
        authorization.setFeatureId(feature.getId());
        authorization.setFeatureVersionId(featureVersion.getId());

        Set<ProfileAuthorization> authorizations = new HashSet<>();
        authorizations.add(authorization);
        productProfileOld.setProfileAuthorizations(authorizations);
        productProfileOld = productProfileRepository.save(productProfileOld);

        Assert.assertNotEquals(productProfileOld.getProfileAuthorizations().iterator().next().getId(), 0);

        // remove features
        Set<Feature> set = productProfileOld.getFeatures();
        Iterator<Feature> iterator = set.iterator();
        iterator.next();
        iterator.remove();

        productProfileOld.setFeatures(set);
        productProfileOld = productProfileRepository.save(productProfileOld);

        Assert.assertTrue(productProfileOld.getFeatures().isEmpty());

    }
}
