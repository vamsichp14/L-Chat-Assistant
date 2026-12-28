package com.kpit.limas.service.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dto.FeatureContext;
import com.kpit.limas.dto.FeatureDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.exception.LimasException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

// TODO: Auto-generated Javadoc
/**
 * The Class FeatureServiceTest.
 */
class FeatureServiceTest extends AbstractLimasServiceTest {

    /** The feature service. */
    @Autowired
    private IfeatureService featureService;

    /** The product profile repository. */
    @Autowired
    private IproductProfileRepository productProfileRepository;

    /** The feature. */
    private Feature feature;

    /** The feature name. */
    private String featureName = "F-Test";

 
    /**
     * Test save feature.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
        void testSaveFeature() throws LimasException {
        feature = new Feature("F-Test", "Feature-ToTest-AccessLevel", null, null, null, null);
        feature = featureService.save(feature);
        assertEquals("F-Test", feature.getName());
    }

 
    /**
     * Test update feature.
     *
     * @throws LimasException the limas exception
     */
    @Disabled("Failing due to recent MSSQL driver updates.  Investigating compatibility and will re-enable once resolved.")
    @Test
    @Order(2)
        void testUpdateFeature() throws LimasException {
        feature.setFeatureVersion(
                new HashSet<>(Collections.singletonList(new FeatureVersion("1.0.0", feature.getId()))));
        AccessLevel accessLevel = new AccessLevel();
        accessLevel.setAccessLevelName("Viewer");
        accessLevel.setAccessLevelId(2);
        accessLevel.setFeatureId(feature.getId());
        feature.setAccessLevel(new HashSet<>(Collections.singletonList(accessLevel)));
        Feature childFeature = featureService
                .save(new Feature("Child-feature", "Child.Feature", feature, null, null, null));
        feature.setChildren(new HashSet<>(Collections.singletonList(childFeature)));
        Feature updatedFeature = featureService.update(feature);
        assertEquals(1, updatedFeature.getAccessLevel().size());
        assertEquals(1, updatedFeature.getFeatureVersion().size());
        assertEquals(1, updatedFeature.getChildren().size());
        updatedFeature.setFeatureVersion(new HashSet<>());
        feature = featureService.update(updatedFeature);
        assertEquals(true, feature.getFeatureVersion().isEmpty());
    }

   
    /**
     * Test get feature context.
     */
    @Test
    @Order(3)
        void testGetFeatureContext() {
        productProfileRepository.save(new ProductProfile("Test-Profile", new HashSet<>(),
                new HashSet<>(Collections.singletonList(feature)), new HashSet<>()));
        feature = featureService.findOne(feature.getId());
        FeatureContext featureContext = featureService.getFeatureContext(feature);
        assertEquals(1, featureContext.getAssignedProfiles().size());
    }


    /**
     * Test feature find by name.
     */
    @Test
    @Order(4)
        void testFeatureFindByName() {
        Feature tempFeature = featureService.findByName("F-Test");
        assertEquals(featureName, tempFeature.getName());
    }

  
    /**
     * Test feature find by string id.
     */
    @Test
    @Order(5)
        void testFeatureFindByStringId() {
        Feature tempFeature = featureService.findByStringId("Feature-ToTest-AccessLevel");
        assertEquals("Feature-ToTest-AccessLevel", tempFeature.getStringId());
    }
    
  
    /**
     * Test find all features.
     */
    @Test
    @Order(6)
        void testFindAllFeatures() {
        List<Feature> featureList = featureService.findAll();
        assertEquals(11, featureList.size());
    }
    
   
    /**
     * Test find one feature.
     */
    @Test
    @Order(7)
        void testFindOneFeature() {
        Feature existingFeature = featureService.findOne(feature.getId());
        assertEquals(existingFeature.getName(), feature.getName());
        assertEquals(existingFeature.getChildren().size(), feature.getChildren().size());
    }
    

    /**
     * Test count of feature.
     */
    @Test
    @Order(8)
        void testCountOfFeature() {
        long countOfFeature = featureService.count();
        assertEquals(11, countOfFeature);
    }
    
    
    /**
     * Test update feature list.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(9)
        void testUpdateFeatureList() throws LimasException {
        Feature newFeature = new Feature("F-Updated-test", "Feature-ToTest-AccessLevel", null, null, null, null);
        newFeature.setStringId("Feature-ToCheck-AccessLevel");
        AccessLevel accessLevel = new AccessLevel();
        accessLevel.setAccessLevelName("Viewer");
        accessLevel.setAccessLevelId(2);
        accessLevel.setFeatureId(newFeature.getId());
        newFeature.setAccessLevel(new HashSet<>(Collections.singletonList(accessLevel)));
        List<Feature> listOfFeature = new ArrayList<>();
        listOfFeature.add(newFeature);
        Feature tempFeature = featureService.findByName("F-Test");
        listOfFeature.add(tempFeature);
        FeatureDto featureDto = new FeatureDto(listOfFeature);
        featureService.updateFeatureList(featureDto);
        Feature checkIsFeatureUpdtaed = featureService.findByName("F-Updated-test");
        assertEquals("F-Updated-test", checkIsFeatureUpdtaed.getName());
    }
    
    /**
     * Test delete feature.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(10)
        void testDeleteFeature() throws LimasException {
        Feature tempFeature = featureService.findByName("F-Updated-test");
        assertEquals(true, featureService.delete(tempFeature));
    }
}
