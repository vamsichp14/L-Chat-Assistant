package com.kpit.limas.dao.config.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/**
 * The Class ReportsConfig.
 */
@Entity
public class ReportsConfig {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The is system user authorized. */
    private boolean isSystemUserAuthorized;

    /**
     * Instantiates a new reports config.
     */
    public ReportsConfig() {
    }

    /**
     * Instantiates a new reports config.
     *
     * @param isSystemUserAuthorized the is system user authorized
     */
    public ReportsConfig(final boolean isSystemUserAuthorized) {
        this.isSystemUserAuthorized = isSystemUserAuthorized;
    }

    /**
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }

    /**
     * Checks if is system user authorized.
     *
     * @return true, if is system user authorized
     */
    public boolean isSystemUserAuthorized() {
        return isSystemUserAuthorized;
    }

    /**
     * Sets the system user authorized.
     *
     * @param isSystemUserAuthorized the new system user authorized
     */
    public void setSystemUserAuthorized(final boolean isSystemUserAuthorized) {
        this.isSystemUserAuthorized = isSystemUserAuthorized;
    }

}
