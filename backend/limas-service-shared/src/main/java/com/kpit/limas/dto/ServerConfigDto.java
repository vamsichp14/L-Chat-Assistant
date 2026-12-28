package com.kpit.limas.dto;

import com.kpit.limas.dao.config.entity.EmailConfig;
import com.kpit.limas.dao.config.entity.GdprConfig;
import com.kpit.limas.dao.config.entity.KeyPair;
import com.kpit.limas.dao.config.entity.ReportsConfig;
import com.kpit.limas.dao.config.entity.UpdateConfig;
import com.kpit.limas.dao.entity.SystemUser;
import java.util.HashSet;
import java.util.Set;

/**
 * The Class ServerConfigDto.
 */
public class ServerConfigDto {

    /** The default login config. */
    private SystemUser defaultLoginConfig;

    /** The email config. */
    private EmailConfig emailConfig;

    /** The key pairs. */
    private Set<KeyPair> keyPairs = new HashSet<>();

    /** The update config. */
    private UpdateConfig updateConfig;

    /** The reports config. */
    private ReportsConfig reportsConfig;

    /** The gdpr config. */
    private GdprConfig gdprConfig;

    /**
     * Gets the default login config.
     *
     * @return the default login config
     */
    public SystemUser getDefaultLoginConfig() {
        return defaultLoginConfig;
    }

    /**
     * Sets the default login config.
     *
     * @param defaultLoginConfig the new default login config
     */
    public void setDefaultLoginConfig(final SystemUser defaultLoginConfig) {
        this.defaultLoginConfig = defaultLoginConfig;
    }

    /**
     * Gets the email config.
     *
     * @return the email config
     */
    public EmailConfig getEmailConfig() {
        return null != emailConfig ? emailConfig : new EmailConfig();
    }

    /**
     * Sets the email config.
     *
     * @param emailConfig the new email config
     */
    public void setEmailConfig(final EmailConfig emailConfig) {
        this.emailConfig = emailConfig;
    }

    /**
     * Gets the key pairs.
     *
     * @return the key pairs
     */
    public Set<KeyPair> getKeyPairs() {
        return (Set<KeyPair>) (null != keyPairs ? keyPairs : new HashSet<>());
    }

    /**
     * Sets the key pairs.
     *
     */
    public void setKeyPairs(final Set<KeyPair> keyPairs) {
        this.keyPairs = keyPairs;
    }

    /**
     * Sets the key pair.
     *
     * @param pair the new key pair
     */
    public void setKeyPair(final KeyPair pair) {
        this.keyPairs.add(pair);
    }

    /**
     * Gets the update config.
     *
     * @return the update config
     */
    public UpdateConfig getUpdateConfig() {
        return null != updateConfig ? updateConfig : new UpdateConfig();
    }

    /**
     * Sets the update config.
     *
     * @param updateConfig the new update config
     */
    public void setUpdateConfig(final UpdateConfig updateConfig) {
        this.updateConfig = updateConfig;
    }

    /**
     * Gets the reports config.
     *
     * @return the reports config
     */
    public ReportsConfig getReportsConfig() {
        return null != reportsConfig ? reportsConfig : new ReportsConfig();
    }

    /**
     * Sets the reports config.
     *
     * @param reportsConfig the new reports config
     */
    public void setReportsConfig(final ReportsConfig reportsConfig) {
        this.reportsConfig = reportsConfig;
    }

    /**
     * Gets the gdpr config.
     *
     * @return the gdpr config
     */
    public GdprConfig getGdprConfig() {
        return null != gdprConfig ? gdprConfig : new GdprConfig();
    }

    /**
     * Sets the gdpr config.
     *
     * @param gdprConfig the new gdpr config
     */
    public void setGdprConfig(final GdprConfig gdprConfig) {
        this.gdprConfig = gdprConfig;
    }
}
