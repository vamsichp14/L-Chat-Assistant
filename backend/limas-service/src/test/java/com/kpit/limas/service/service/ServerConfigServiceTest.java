package com.kpit.limas.service.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import com.kpit.limas.dao.config.entity.EmailConfig;
import com.kpit.limas.dao.config.entity.GdprConfig;
import com.kpit.limas.dao.config.entity.KeyPair;
import com.kpit.limas.dao.config.entity.ReportsConfig;
import com.kpit.limas.dao.config.entity.UpdateConfig;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.dto.ServerConfigDto;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IserverConfigService;
import com.kpit.limas.service.exception.LimasException;
import java.util.HashSet;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * The Class ServerConfigServiceTest.
 */
class ServerConfigServiceTest extends AbstractLimasServiceTest {

    /** The server config service. */
    @Autowired
    private IserverConfigService serverConfigService;

    /** The system user repository. */
    @Autowired
    private IsystemUserRepository systemUserRepository;

    /**
     * Test find all empty.
     */
    @Test
    @Order(1)
    void testFindAllEmpty() {
        ServerConfigDto serverConfigDto = serverConfigService.findAll();
        assertNotNull(serverConfigDto);
    }

    /**
     * Test update server config dto.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
    void testUpdateServerConfigDto() throws LimasException {
        SystemUser systemUser = new SystemUser("TestUser", "User", "LastName", "email@kpit.com", "KPIT", "KPIT", "EN", "Kpit#123", new HashSet<>(), new HashSet<>(), null, true);
        systemUser = systemUserRepository.save(systemUser);
        GdprConfig gdprConfig = new GdprConfig();
        gdprConfig.setGdprComplianceRequired(true);
        gdprConfig.setGdprLicense("gjahfgutfdjhasdfgasjhdbasjydias");
        ServerConfigDto serverConfigDto = new ServerConfigDto();
        serverConfigDto.setDefaultLoginConfig(systemUser);
        EmailConfig emailConfig = new EmailConfig(2000, false, false);
        serverConfigDto.setEmailConfig(emailConfig);
        serverConfigDto.setGdprConfig(gdprConfig);
        KeyPair keyPair = new KeyPair("dummy", "dummykey", "dummykey", true, "dummyUID");
        serverConfigDto.setKeyPair(keyPair);
        ReportsConfig reportsConfig = new ReportsConfig();
        serverConfigDto.setReportsConfig(reportsConfig);
        UpdateConfig updateConfig = new UpdateConfig();
        serverConfigDto.setUpdateConfig(updateConfig);
        serverConfigService.update(serverConfigDto);
        ServerConfigDto savedServerConfigDto = serverConfigService.findAll();
        assertNotNull(savedServerConfigDto);
    }

    /**
     * Creates the server config dto.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(3)
    void createServerConfigDto() throws LimasException {
        EmailConfig emailConfig = new EmailConfig(0, true, true);

     
        GdprConfig gdprConfig = new GdprConfig();
        gdprConfig.setGdprComplianceRequired(true);
        gdprConfig.setGdprLicense("some‑valid‑license‑string");

        UpdateConfig updateConfig = new UpdateConfig("test-finalDirectory", "test-finalDataSubDirectory", "test-finalApplicationSubDirectory", false, "test-repositoryType");

        ServerConfigDto serverConfigDto = new ServerConfigDto();
        serverConfigDto.setEmailConfig(emailConfig);
        serverConfigDto.setUpdateConfig(updateConfig);

        KeyPair keyPair = new KeyPair("dummy", "dummykey", "dummykey", true, "dummyUID");

        serverConfigDto.setKeyPair(keyPair);
        serverConfigDto.setGdprConfig(gdprConfig); // <-- crucial line

        // ----- 4️⃣ Call the service under test -------------------------
        ServerConfigDto created = serverConfigService.create(serverConfigDto);

        // ----- 5️⃣ Verify that the persisted DTO contains the same data
        assertNotNull(created);
        assertEquals(gdprConfig.getGdprLicense(), created.getGdprConfig().getGdprLicense());
    }

    /**
     * Test find all server config.
     */
    @Test
    @Order(4)
    void testFindAllServerConfig() {
        ServerConfigDto serverConfigDto = serverConfigService.findAll();
        assertNotNull(serverConfigDto);
    }

}
