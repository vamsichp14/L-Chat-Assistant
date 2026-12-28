package com.kpit.limas.service.service;

import static org.junit.Assert.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;

import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IfeatureService;
import com.kpit.limas.service.exception.LimasException;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * The Class AccessLevelTest.
 */
class AccessLevelTest extends AbstractLimasServiceTest {

    /** The LOGGER for log. */
    private static final Logger LOGGER = LoggerFactory.getLogger(AccessLevelTest.class);

    /** The feature. */
    private Feature feature;

    /** The feature service. */
    @Autowired
    IfeatureService featureService;

    /**
     * Test feature version create.
     *
     * @throws LimasException the limas exception
     */
    @Test
     void testFeatureVersionCreate() throws LimasException {
        AccessLevel accessLevel = new AccessLevel();
        accessLevel.setAccessLevelName("accessLevelName21212");
        accessLevel.setAccessLevelId(0);
        accessLevel.setFeatureId(feature.getId());
        Set<AccessLevel> accessLevels = new HashSet<>();
        accessLevels.add(accessLevel);
        feature.setAccessLevel(accessLevels);
        feature = featureService.update(feature);

        assertNotEquals(feature.getAccessLevel().iterator().next().getId(), 0);
        assertEquals(1, feature.getAccessLevel().size());
    }

    /**
     * Inits the.
     */
    @BeforeEach
    public void init() {
        feature = new Feature("FV-Test787878", "Feature-ToTest-AccessLevel7878", null, null, null, null);
        try {
            feature = featureService.save(feature);
        } catch (LimasException ex) {
            LOGGER.error("Exception occured " + ex.getMessage());
        }

    }

}
