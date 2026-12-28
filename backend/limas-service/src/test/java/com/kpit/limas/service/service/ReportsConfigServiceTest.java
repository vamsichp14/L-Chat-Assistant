package com.kpit.limas.service.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.config.entity.ReportsConfig;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IreportsConfigService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;



/**
 * The Class ReportsConfigServiceTest.
 */
class ReportsConfigServiceTest extends AbstractLimasServiceTest {

    /** The reports config service. */
    @Autowired
    private IreportsConfigService reportsConfigService;

    /** The reports config. */
    private ReportsConfig reportsConfig;


    /**
     * Test save report config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
        void testSaveReportConfig() throws LimasException {
        reportsConfig = new ReportsConfig(true);
        reportsConfig = reportsConfigService.save(reportsConfig);
        assertNotNull(reportsConfig);
    }


    /**
     * Testupdate report config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
        void testupdateReportConfig() throws LimasException {
        reportsConfig.setSystemUserAuthorized(false);
        reportsConfig = reportsConfigService.update(reportsConfig);
        assertNotNull(reportsConfig);
    }
    
    /**
     * Test find all reports config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(3)
        void testFindAllReportsConfig() throws LimasException {
        List<ReportsConfig> reportsConfigs = reportsConfigService.findAll();
        assertEquals(1, reportsConfigs.size());
    }  
    
    /**
     * Test find one reports config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(4)
        void testFindOneReportsConfig() throws LimasException {
        ReportsConfig existingReportsConfig = reportsConfigService.findOne(reportsConfig.getId());
        assertEquals(reportsConfig.getId(), existingReportsConfig.getId());
    } 
    
    @Test
    @Order(5)
        void testCountOfReportsConfig() throws LimasException {
        long count = reportsConfigService.count();
        assertEquals(1, count);
    } 

    /**
     * Test delete.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
        void testDelete() throws LimasException {
        boolean isDeleted = reportsConfigService.delete(reportsConfig);
        assertTrue(isDeleted);
    }
}
