/*
 *
 */

package com.kpit.limas.service.service;

import static org.junit.Assert.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.repository.IfeatureVersionRepository;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.api.IfeatureVersionService;
import com.kpit.limas.service.api.impl.FeatureVersionServiceImpl;
import com.kpit.limas.service.exception.LimasException;
import java.util.Collections;
import java.util.HashSet;
import java.util.Optional;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * The Class FeatureVersionServiceTest.
 */
class FeatureVersionServiceTest extends AbstractLimasServiceTest {

    /** The feature version service. */
    @Autowired
    private IfeatureVersionService featureVersionService;

    /** The feature service. */
    @Autowired
    private IfeatureService featureService;

    /** The repository. */
    @Mock
    private IfeatureVersionRepository repository;
    
    @InjectMocks
    private FeatureVersionServiceImpl featureVersionServiceImpl;

    /** The feature version. */
    private String version = "2.0.1";

    /** The id. */
    private long id = 1;

    /** The feature version. */
    FeatureVersion featureVersion;

    /**
     * Sets the up.
     */
    @BeforeAll
     void setUp() {
        featureVersion = new FeatureVersion(version, id);
    }


    /**
     * Test save feature version first.
     *
     * @throws LimasException the limas exception
     */
    @Disabled("Failing due to recent MSSQL driver updates.  Investigating compatibility and will re-enable once resolved.")
    @Test
    @Order(1)
    void testSaveFeatureVersionFirst() throws LimasException {
        Feature feature = new Feature("F-Test", "Feature-ToTest-AccessLevel", null, null, null, null);
        feature = featureService.save(feature);
        feature.setFeatureVersion(new HashSet<>(Collections.singletonList(new FeatureVersion("2.0.0", feature.getId()))));
        feature = featureService.update(feature);
        assertTrue(feature.getFeatureVersion().iterator().next().getId() > 0);
    }


    /**
     * Test update feature version.
     *
     * @throws LimasException the limas exception
     */
    @Disabled("Failing due to recent MSSQL driver updates.  Investigating compatibility and will re-enable once resolved.")
    @Test
    @Order(2)
    void testUpdateFeatureVersion() throws LimasException {
        FeatureVersion featureVersion = featureVersionService.findAll().get(0);
        featureVersion.setFeatureVersion("2.0.1");
        featureVersion = featureVersionService.update(featureVersion);
        assertEquals(version, featureVersion.getFeatureVersion());
    }


    /**
     * Test find one feature version.
     */
    @Disabled("Failing due to recent MSSQL driver updates.  Investigating compatibility and will re-enable once resolved.")
    @Test
    @Order(3)
    void testFindOneFeatureVersion() {
        when(repository.findById(id)).thenReturn(Optional.of(featureVersion));
        FeatureVersion version = featureVersionService.findOne(id);
        assertEquals(featureVersion.getFeatureId(), version.getFeatureId());
    }


    /**
     * Test feature version count.
     */
    @Test
    @Order(4)
    void testFeatureVersionCount() {
        long expectedCount = 0;
        when(repository.count()).thenReturn(expectedCount);
        long actualCount = featureVersionServiceImpl.count();
        assertEquals(expectedCount, actualCount);
    }

    /**
     * Test save feature version.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(5)
    void testSaveFeatureVersion() throws LimasException {
        Feature feature = new Feature("F-Version-Test", "Feature-ToTest-AccessLevel-test", null, null, null, null);
        feature = featureService.save(feature);
        FeatureVersion featureVersion2 = new FeatureVersion("1.0.1", feature.getId());
        FeatureVersion featureVersion1 = featureVersionService.save(featureVersion2);
        assertEquals(featureVersion2, featureVersion1);
    }

    /**
     * Test delete feature version.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
    void testDeleteFeatureVersion() throws LimasException {
        Feature feature = new Feature("F-Version-delete", "Feature-ToTest-AccessLevel-delete", null, null, null, null);
        feature = featureService.save(feature);
        FeatureVersion featureVersion2 = new FeatureVersion("1.0.1", feature.getId());
        boolean status = featureVersionService.delete(featureVersion2);
        assertEquals(true, status);
    }


    /**
     * Test get feature version of feature.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(7)
    void testGetFeatureVersionOfFeature() throws LimasException {
        Feature feature = new Feature("F-Test-find", "Feature-ToTest-AccessLevel-find", null, null, null, null);
        feature = featureService.save(feature);
        FeatureVersion featureVersion2 = new FeatureVersion("1.0.1", feature.getId());
        featureVersion2.setUpdateComment("requested feature version is found");
        featureVersionService.save(featureVersion2);
        String status = featureVersionService.getFatureVersionOfFeature("Feature-ToTest-AccessLevel-find", "1.0.1");
        assertNotNull(status);
    }


    /**
     * Test get feature version of feature null.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(8)
    void testGetFeatureVersionOfFeatureNull() throws LimasException {
        Feature feature = new Feature("F-Test-find1", "Feature-ToTest-AccessLevel-find1", null, null, null, null);
        feature = featureService.save(feature);
        String status = featureVersionService.getFatureVersionOfFeature("Feature-ToTest-AccessLevel-find1", "1.0.1");
        assertEquals(null, status);
    }

}
