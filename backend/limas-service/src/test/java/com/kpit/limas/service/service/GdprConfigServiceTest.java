package com.kpit.limas.service.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.kpit.limas.dao.config.entity.GdprConfig;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IgdprConfigService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;


/**
 * The Class GdprConfigServiceTest.
 */
class GdprConfigServiceTest extends AbstractLimasServiceTest {

    /** The gdpr config service. */
    @Autowired
    private IgdprConfigService gdprConfigService;

    /** The gdpr config. */
    private GdprConfig gdprConfig;

    /**
     * Inits the.
     */
    @BeforeAll
    public void init() {
        gdprConfig = new GdprConfig(); 
        gdprConfig.setGdprComplianceRequired(true);
        gdprConfig.setGdprLicense("Test GDPR Compliance note");
    }

 
    /**
     * Test save gdpr config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
        void testSaveGdprConfig() throws LimasException {
        gdprConfig = gdprConfigService.save(gdprConfig);
        assertEquals("Test GDPR Compliance note", gdprConfig.getGdprLicense());
    }


    /**
     * Test find one gdpr config.
     */
    @Test
    @Order(2)
        void testFindOneGdprConfig() {
        GdprConfig config = gdprConfigService.findOne(gdprConfig.getId());
        assertEquals(config.getId(), gdprConfig.getId());
    }

    /**
     * Test count gdpr config.
     */
    @Test
    @Order(3)
        void testCountGdprConfig() {
        long count = gdprConfigService.count();
        assertEquals(1, count);
    }

  
    /**
     * Test update gdpr config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(4)
        void testUpdateGdprConfig() throws LimasException {
        gdprConfig.setGdprComplianceRequired(false);
        gdprConfig = gdprConfigService.update(gdprConfig);
        assertEquals(false, gdprConfig.isGdprComplianceRequired());
    }

    /**
     * Test find all gdpr config.
     */
    @Test
    @Order(5)
        void testFindAllGdprConfig() {
        List<GdprConfig> gdprConfigList = gdprConfigService.findAll();
        assertEquals(1, gdprConfigList.size());
    }

    /**
     * Test delete gdpr config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
        void testDeleteGdprConfig() throws LimasException {
        boolean isDeleted = gdprConfigService.delete(gdprConfig);
        assertEquals(true, isDeleted);
    }
}
