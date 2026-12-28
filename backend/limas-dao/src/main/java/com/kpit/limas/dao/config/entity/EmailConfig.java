package com.kpit.limas.dao.config.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/**
 * The Class EmailConfig.
 */
@Entity
public class EmailConfig {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The smtp server port. */
    private long smtpServerPort;

    /** The smtp server authentication. */
    private boolean smtpServerAuthentication;

    /** The smtp server ssl tls. */
    private boolean smtpServerSslTls;

    /**
     * Instantiates a new email config.
     */
    public EmailConfig() {
    }

    /**
     * Instantiates a new email config.
     *
     * @param smtpServer the smtp server
     * @param smtpServerPort the smtp server port
     * @param smtpServerAuthentication the smtp server authentication
     * @param smtpServerSslTls the smtp server ssl tls
     * @param smtpAccountName the smtp account name
     * @param smtpAccountPassword the smtp account password
     * @param senderAdress the sender adress
     */
    public EmailConfig(final long smtpServerPort, final boolean smtpServerAuthentication,
            final boolean smtpServerSslTls) {
        this.smtpServerAuthentication = smtpServerAuthentication;
        this.smtpServerPort = smtpServerPort;
        this.smtpServerSslTls = smtpServerSslTls;
    }

    /**
     * Gets the smtp server port.
     *
     * @return the smtp server port
     */
    public long getSmtpServerPort() {
        return smtpServerPort;
    }

    /**
     * Sets the smtp server port.
     *
     * @param smtpServerPort the new smtp server port
     */
    public void setSmtpServerPort(final long smtpServerPort) {
        this.smtpServerPort = smtpServerPort;
    }

    /**
     * Checks if is smtp server authentication.
     *
     * @return true, if is smtp server authentication
     */
    public boolean isSmtpServerAuthentication() {
        return smtpServerAuthentication;
    }

    /**
     * Sets the smtp server authentication.
     *
     * @param smtpServerAuthentication the new smtp server authentication
     */
    public void setSmtpServerAuthentication(final boolean smtpServerAuthentication) {
        this.smtpServerAuthentication = smtpServerAuthentication;
    }

    /**
     * Checks if is smtp server ssl tls.
     *
     * @return true, if is smtp server ssl tls
     */
    public boolean isSmtpServerSslTls() {
        return smtpServerSslTls;
    }

    /**
     * Sets the smtp server ssl tls.
     *
     * @param smtpServerSslTls the new smtp server ssl tls
     */
    public void setSmtpServerSslTls(final boolean smtpServerSslTls) {
        this.smtpServerSslTls = smtpServerSslTls;
    }

    /**
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }


}
