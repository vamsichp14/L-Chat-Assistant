package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.config.entity.EmailConfig;
import com.kpit.limas.dao.config.entity.GdprConfig;
import com.kpit.limas.dao.config.entity.KeyPair;
import com.kpit.limas.dao.config.entity.ReportsConfig;
import com.kpit.limas.dao.config.entity.UpdateConfig;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dto.ServerConfigDto;
import com.kpit.limas.service.api.IemailConfigService;
import com.kpit.limas.service.api.IgdprConfigService;
import com.kpit.limas.service.api.IkeyPairService;
import com.kpit.limas.service.api.IreportsConfigService;
import com.kpit.limas.service.api.IserverConfigService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.api.IupdateConfigService;
import com.kpit.limas.service.enc.AzureUtility;
import com.kpit.limas.service.enc.SymmetricKeyEncryptionUtility;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.security.NoSuchAlgorithmException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * The Class ServerConfigServiceImpl.
 *
 * @author amodm1
 */
@SuppressFBWarnings(value = "FCBL_FIELD_COULD_BE_LOCAL", justification = "Field is kept at class level for future extensibility or testing purposes")
@Service
public class ServerConfigServiceImpl implements IserverConfigService {

    /** The email config service. */
    @Autowired
    IemailConfigService emailConfigService;

    /** The update config service. */
    @Autowired
    IupdateConfigService updateConfigService;

    /** The key pair service. */
    @Autowired
    IkeyPairService keyPairService;

    /** The system user service. */
    @Autowired
    IsystemUserService systemUserService;

    /** The reports config service. */
    @Autowired
    IreportsConfigService reportsConfigService;

    /** The gdpr config service. */
    @Autowired
    IgdprConfigService gdprConfigService;
    
    /** The key vault url. */
    @Value("${azure.key.vault.url}")
    private String keyVaultUrl;

    /** The hex key name. */
    @Value("${azure.hex.key.name}")
    private String hexKeyName;
    
    /** The azure utility. */
    @Autowired
    AzureUtility azureUtility;

    /**
     * Java >= 8.
     *
     * @param config the config
     * @return the server config dto
     * @throws LimasException the limas exception
     * @deprecated (when, why, refactoring advice...)
     */
    @Override
    @Deprecated(since = "2.11", forRemoval = true)
    public ServerConfigDto create(final ServerConfigDto config) throws LimasException {
        // create email config
        final ServerConfigDto configDto = new ServerConfigDto();
        final EmailConfig emailConfig = emailConfigService.save(config.getEmailConfig());
        final UpdateConfig updateConfig = updateConfigService.save(config.getUpdateConfig());
        final ReportsConfig reportsConfig = reportsConfigService.save(config.getReportsConfig());
        final GdprConfig gdprConfig = gdprConfigService.save(config.getGdprConfig());

        for (final KeyPair iterable_element : config.getKeyPairs()) {
            configDto.setKeyPair(keyPairService.save(iterable_element));
        }

        configDto.setEmailConfig(emailConfig);
        configDto.setUpdateConfig(updateConfig);
        configDto.setReportsConfig(reportsConfig);
        configDto.setGdprConfig(gdprConfig);
        return configDto;
    }

    /**
     * Find all.
     *
     * @return the server config dto
     */
    /*
     * (non-Javadoc)
     *
     * @see com.kpit.limas.api.IServerConfigService#findAll()
     */
    @Override
    public ServerConfigDto findAll() {
        final ServerConfigDto configDto = new ServerConfigDto();
        final List<EmailConfig> emailConfig = emailConfigService.findAll();
        final List<UpdateConfig> updateConfig = updateConfigService.findAll();
        final List<KeyPair> keyPairs = keyPairService.findAll();
        final SystemUser defaultLoginConfig = systemUserService.findByIsDefault(true);
        final List<ReportsConfig> reportsConfig = reportsConfigService.findAll();
        final List<GdprConfig> gdprConfig = gdprConfigService.findAll();

        if (!emailConfig.isEmpty()) {
            configDto.setEmailConfig(emailConfig.get(0));
        } else {
            configDto.setEmailConfig(new EmailConfig());
        }

        if (!updateConfig.isEmpty()) {
            configDto.setUpdateConfig(updateConfig.get(0));
        } else {
            configDto.setUpdateConfig(new UpdateConfig());
        }

        keyPairs.stream().forEach(configDto::setKeyPair);

        if (null != reportsConfig && !reportsConfig.isEmpty()) {
            configDto.setReportsConfig(reportsConfig.get(0));
        } else {
            configDto.setReportsConfig(new ReportsConfig());
        }

        if (null != defaultLoginConfig) {
            configDto.setDefaultLoginConfig(defaultLoginConfig);
        }

        if (!gdprConfig.isEmpty()) {
            configDto.setGdprConfig(gdprConfig.get(0));
        } else {
            configDto.setGdprConfig(new GdprConfig());
        }
        return configDto;

    }

    /**
     * Java >= 8.
     *
     * @param serverConfigDto the server config dto
     * @return the server config dto
     * @throws LimasException the limas exception
     * @deprecated (when, why, refactoring advice...)
     */
    @Override
    @Deprecated(since = "2.11", forRemoval = true)
    public ServerConfigDto update(ServerConfigDto serverConfigDto) throws LimasException {
        ServerConfigDto configDto = new ServerConfigDto();
        updateEmailConfig(serverConfigDto, configDto);

        updateConfig(serverConfigDto, configDto);

        updateReportConfig(serverConfigDto, configDto);

        for (KeyPair iterableElement : serverConfigDto.getKeyPairs()) {
            if (iterableElement.getId() != 0) {
                configDto.setKeyPair(keyPairService.update(iterableElement));
            } else {
                iterableElement = keyPairService.save(iterableElement);
                configDto.setKeyPair(keyPairService.save(iterableElement));
            }
        }

        // check if keypair/s should be deleted
        Set<KeyPair> keyPairs = new HashSet<>(keyPairService.findAll());
        boolean changed = keyPairs.removeAll(configDto.getKeyPairs());

        if (changed || serverConfigDto.getKeyPairs().isEmpty()) {
            for (KeyPair keyPair : keyPairs) {
                keyPairService.delete(keyPair);
            }
        }

        SystemUser defaultLoginConfig = systemUserService.update(serverConfigDto.getDefaultLoginConfig());
        configDto.setDefaultLoginConfig(defaultLoginConfig);

        updateGdprConfig(serverConfigDto, configDto);
        return configDto;
    }

    private void updateGdprConfig(ServerConfigDto serverConfigDto, ServerConfigDto configDto) throws LimasException {
        if (serverConfigDto.getGdprConfig().getId() != 0) {
            final GdprConfig gdprConfig = gdprConfigService.update(serverConfigDto.getGdprConfig());
            configDto.setGdprConfig(gdprConfig);
        } else {
            final GdprConfig gdprConfig = gdprConfigService.save(serverConfigDto.getGdprConfig());
            configDto.setGdprConfig(gdprConfig);
        }
    }

    private void updateReportConfig(ServerConfigDto serverConfigDto, ServerConfigDto configDto) throws LimasException {
        if (serverConfigDto.getReportsConfig().getId() != 0) {
            final ReportsConfig reportsConfig = reportsConfigService.update(serverConfigDto.getReportsConfig());
            configDto.setReportsConfig(reportsConfig);
        } else {
            final ReportsConfig reportsConfig = reportsConfigService.save(serverConfigDto.getReportsConfig());
            configDto.setReportsConfig(reportsConfig);
        }
    }

    private void updateConfig(ServerConfigDto serverConfigDto, ServerConfigDto configDto) throws LimasException {
        UpdateConfig updateConfig = null;
        if (serverConfigDto.getUpdateConfig().getId() != 0) {
            updateConfig = updateConfigService.update(serverConfigDto.getUpdateConfig());
        } else {
            updateConfig = updateConfigService.save(serverConfigDto.getUpdateConfig());
        }
        configDto.setUpdateConfig(updateConfig);
    }

    private void updateEmailConfig(ServerConfigDto serverConfigDto, ServerConfigDto configDto) throws LimasException {
        EmailConfig emailConfig = null;

        if (serverConfigDto.getEmailConfig().getId() != 0) {
            emailConfig = emailConfigService.update(serverConfigDto.getEmailConfig());
        } else {
            emailConfig = emailConfigService.save(serverConfigDto.getEmailConfig());
        }
        configDto.setEmailConfig(emailConfig);
    }

    /**
     * Generate symmetric key.
     *
     * @return the string
     * @throws NoSuchAlgorithmException the no such algorithm exception
     */
    @Override
    public String generateSymmetricKey() throws NoSuchAlgorithmException {
        SymmetricKeyEncryptionUtility encryptionUtility = new SymmetricKeyEncryptionUtility();
        var secretKey = encryptionUtility.generateKey(192);
        azureUtility.storeKeyInKeyVault(secretKey, hexKeyName);
        return azureUtility.loadKeyFromKeyVault(hexKeyName);
    }

}
