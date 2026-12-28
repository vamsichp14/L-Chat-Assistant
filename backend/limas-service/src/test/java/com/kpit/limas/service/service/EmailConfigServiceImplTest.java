package com.kpit.limas.service.service;

import static org.junit.Assert.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.config.entity.EmailConfig;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IemailConfigService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;



/**
 * The Class EmailConfigServiceImplTest.
 */
class EmailConfigServiceImplTest extends AbstractLimasServiceTest {

    /** The email config service. */
    @Autowired
    private IemailConfigService emailConfigService;

    /** The email config. */
    private EmailConfig emailConfig;
    
    /** The email. */
    private String email = "updatedEmail@kpit.com";

    /**
     * Inits the.
     */
    @BeforeAll
    public void init() {
        emailConfig = new EmailConfig(25, true, true);
    }

  
    /**
     * Test save email config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
        void testSaveEmailConfig() throws LimasException {
        emailConfig = emailConfigService.save(emailConfig);
        assertTrue(emailConfig.getId() > 0);
    }

 
    /**
     * Test count email config.
     */
    @Test
    @Order(2)
        void testCountEmailConfig() {
        long count = emailConfigService.count();
        assertTrue(count > 0);
    }

 
    /**
     * Test update email config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(3)
        void testUpdateEmailConfig() throws LimasException {
        emailConfig.setSmtpServerAuthentication(false);
        emailConfig.setSmtpServerSslTls(false);
        emailConfig = emailConfigService.update(emailConfig);
        assertNotNull(emailConfig);
    }
    
 
    /**
     * Test find all email config.
     */
    @Test
    @Order(4)
        void testFindAllEmailConfig() {
        List<EmailConfig> emailConfigList = emailConfigService.findAll();
        assertEquals(1, emailConfigList.size());
    }


    /**
     * Test find one email config.
     */
    @Test
    @Order(5)
        void testFindOneEmailConfig() {
        EmailConfig emailConfigObject = emailConfigService.findOne(emailConfig.getId());
        assertEquals(emailConfigObject.getId(), emailConfig.getId());
    }
    
  
    /**
     * Test find count email config.
     */
    @Test
    @Order(6)
        void testFindCountEmailConfig() {
        long count = emailConfigService.count();
        assertEquals(1, count);
    }

    /**
     * Test delete email config.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(7)
        void testDeleteEmailConfig() throws LimasException {
        boolean isDeleted = emailConfigService.delete(emailConfig);
        assertTrue(isDeleted);
    }
}
