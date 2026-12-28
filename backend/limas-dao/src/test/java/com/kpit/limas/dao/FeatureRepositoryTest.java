package com.kpit.limas.dao;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.repository.IfeatureRepository;
import org.junit.Assert;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

/**
 * The Class FeatureRepositoryTest.
 */
@DataJpaTest
class FeatureRepositoryTest {

    /** The feature repository. */
    private final IfeatureRepository featureRepository;

    /**
     * Instantiates a new feature repository test.
     *
     * @param featureRepository the feature repository
     */
    @Autowired
    FeatureRepositoryTest(final IfeatureRepository featureRepository) {
        this.featureRepository = featureRepository;
    }

    /**
     * Test feature repository.
     */
    @Test
    void testFeatureRepository() {
        final Feature feature = new Feature("test.feature", "test.feature", null, null, null, null);
        Feature matcher = featureRepository.save(feature);
        Assert.assertEquals(feature.getName(), matcher.getName());
    }

    /**
     * Test sub feature repository.
     */
    @Test
    void testSubFeatureRepository() {
        Feature feature = new Feature("test.feature", "test.feature", null, null, null, null);
        Feature parent = featureRepository.save(feature);
        Feature subFeature = new Feature("test.feature.sub", "test.feature.sub", parent, null, null, null);
        Feature subFeature2 = featureRepository.save(subFeature);
        Assert.assertEquals(subFeature.getId(), subFeature2.getId());
    }

    /**
     * Test find by feature id.
     */
    @Test
    void testFindByFeatureId() {
        Feature feature = new Feature("test.feature", "test.feature", null, null, null, null);
        feature = featureRepository.save(feature);
        Feature feature1 = featureRepository.findByStringId(feature.getStringId());
        Assert.assertNotNull(feature1);
    }

}
