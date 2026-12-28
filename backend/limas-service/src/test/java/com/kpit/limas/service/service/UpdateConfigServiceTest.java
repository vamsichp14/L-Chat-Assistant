package com.kpit.limas.service.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.config.entity.UpdateConfig;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IupdateConfigService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;


/**
 * The Class UpdateConfigServiceTest.
 */
class UpdateConfigServiceTest extends AbstractLimasServiceTest {

    /** The update config service. */
    @Autowired
    private IupdateConfigService updateConfigService;

    /** The update config. */
    private UpdateConfig updateConfig;
    
    /** The update config direcotory. */
    private String configDirectory = "/home/kpit/dev/updated";
    


    /**
     * Test save update config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
        void testSaveUpdateConfig() throws LimasException {
        updateConfig = new UpdateConfig("/home/kpit/dev/updates", "dataRepository", "applicationRepository", false,
                "file");
        updateConfig = updateConfigService.save(updateConfig);
        assertNotNull(updateConfig);
    }


    /**
     * Test update config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
        void testUpdateConfig() throws LimasException {
        updateConfig.setDirectory("/home/kpit/dev/updated");
        updateConfig.setSquirrelUpdateServer(true);
        updateConfig = updateConfigService.update(updateConfig);
        assertEquals(configDirectory, updateConfig.getDirectory());
    }


    /**
     * Test count config.
     */
    @Test
    @Order(3)
        void testCountConfig() {
        long count = updateConfigService.count();
        assertEquals(1, count);
    }

    /**
     * Test find all update config.
     */
    @Test
    @Order(4)
    void testFindAllUpdateConfig() {
        List<UpdateConfig> updateConfigs = updateConfigService.findAll();
        assertEquals(1, updateConfigs.size());
    }
    
    /**
     * Test find one update config.
     */
    @Test
    @Order(5)
    void testFindOneUpdateConfig() {
        UpdateConfig updateConfigObject = updateConfigService.findOne(updateConfig.getId());
        assertEquals(updateConfig.getId(), updateConfigObject.getId());
    }
    

    /**
     * Test delete update config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
        void testDeleteUpdateConfig() throws LimasException {
        boolean isDeleted = updateConfigService.delete(updateConfig);
        assertTrue(isDeleted);
    }
}
