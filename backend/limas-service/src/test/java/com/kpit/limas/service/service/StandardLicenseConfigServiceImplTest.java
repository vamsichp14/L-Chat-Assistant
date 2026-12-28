package com.kpit.limas.service.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.StandardLicenseConfig;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IstandardLicenseConfigRepository;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IstandardLicenseConfigService;
import com.kpit.limas.service.exception.LimasException;
import com.kpit.limas.service.service.controller.LimasServiceApplicationRestTests;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import org.junit.Assert;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * The Class StandardLicenseConfigServiceImplTest.
 */
class StandardLicenseConfigServiceImplTest extends LimasServiceApplicationRestTests {

    /** The product profile service. */
    @Autowired
    IproductProfileService productProfileService;

    /** The standard license config repository. */
    @Autowired
    IstandardLicenseConfigRepository standardLicenseConfigRepository;

    /** The standard license config service. */
    @Autowired
    IstandardLicenseConfigService standardLicenseConfigService;
  

    /**
     * Test save standard config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
        void testSaveStandardConfig() throws LimasException {
        SystemUser systemUser = systemUserRepository.findByEmail("e1Sl@mail.com");
        ProductProfile productProfile = productProfileService.findByName("Mock-Profile-6");
        StandardLicenseConfig standardLicenseConfig = new StandardLicenseConfig(true, new Date(), new Date(), null,
                null, productProfile, productProfile.getProfileRoles().iterator().next(), systemUser, 10, new Date(),
                new Date());
        standardLicenseConfig = standardLicenseConfigService.save(standardLicenseConfig);
        Assert.assertNotNull(standardLicenseConfig);
    }


    /**
     * Test update standard config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
        void testUpdateStandardConfig() throws LimasException {
        StandardLicenseConfig standardLicenseConfig = standardLicenseConfigRepository
                .findByProductProfile(productProfileService.findByName("Mock-Profile-6").getId());
        Assert.assertNotNull(standardLicenseConfig);
        standardLicenseConfig.setNumberOfLicenses(20);
        standardLicenseConfig = standardLicenseConfigService.update(standardLicenseConfig);
        Assert.assertEquals(20, standardLicenseConfig.getNumberOfLicenses());
    }
    
    /**
     * Test find all standard license config.
     */
    @Test
    @Order(3)
        void testFindAllStandardLicenseConfig() {
        List<StandardLicenseConfig> standardLicenseConfig = standardLicenseConfigService.findAll();
        assertNotEquals(0, standardLicenseConfig.size());
    }
    
    
    /**
     * Test find count standard license config.
     */
    @Test
    @Order(4)
        void testFindCountStandardLicenseConfig() {
        long existingStandardLicenseConfig = standardLicenseConfigService.count();
        assertNotEquals(0, existingStandardLicenseConfig);
    }
    

    /**
     * Test delete standard config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(5)
        void testDeleteStandardConfig() throws LimasException {
        StandardLicenseConfig standardLicenseConfig = standardLicenseConfigRepository
                .findByProductProfile(productProfileService.findByName("Mock-Profile-6").getId());
        Assert.assertNotNull(standardLicenseConfig);
        standardLicenseConfigService.delete(standardLicenseConfig);
        standardLicenseConfig = standardLicenseConfigRepository.findById(standardLicenseConfig.getId());
        Assert.assertNull(standardLicenseConfig);
    }
    
    /**
     * Test udate standard configs.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
    void testUdateStandardConfigs() throws LimasException {
        SystemUser systemUser = systemUserRepository.findByEmail("e1Sl@mail.com");
        ProductProfile productProfile = productProfileService.findByName("Mock-Profile-6");
        StandardLicenseConfig newStandardLicenseConfig = new StandardLicenseConfig(true, new Date(), new Date(), null,
                null, productProfile, productProfile.getProfileRoles().iterator().next(), systemUser, 10, new Date(),
                new Date());

        newStandardLicenseConfig = standardLicenseConfigService.save(newStandardLicenseConfig);
        StandardLicenseConfig standardLicenseConfigById = standardLicenseConfigService.findOne(newStandardLicenseConfig.getId());
        List<StandardLicenseConfig> listOfStandardLicense = new ArrayList<>();
        listOfStandardLicense.add(newStandardLicenseConfig);
        List<StandardLicenseConfig> updatedListOfStandardLicense = standardLicenseConfigService.updateStdConfigs(listOfStandardLicense); 
        StandardLicenseConfig standardLicenseConfigByProduct = standardLicenseConfigService.findByProductProfile(productProfile.getId());
        assertEquals(listOfStandardLicense.size(), updatedListOfStandardLicense.size());
        assertEquals(newStandardLicenseConfig.getId(), standardLicenseConfigById.getId());
        assertEquals(newStandardLicenseConfig.getProductProfile().getId(), standardLicenseConfigByProduct.getProductProfile().getId());
        
    }

}
