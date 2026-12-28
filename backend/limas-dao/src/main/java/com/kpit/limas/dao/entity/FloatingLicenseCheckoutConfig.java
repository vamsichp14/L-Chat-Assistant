package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

/**
 * The Class FloatingLicenseCheckoutConfig.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class FloatingLicenseCheckoutConfig {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The checkout time. */
    private int checkoutTime;

    /** The floating license config. */
    @ManyToOne
    @JoinColumn(name = "FL_CONFIG_ID", foreignKey = @ForeignKey(name = "FK_FL_CONFIG_ID"))
    private FloatingLicenseConfig floatingLicenseConfig;

    /**
     * Instantiates a new floating license checkout config.
     */
    public FloatingLicenseCheckoutConfig() {
        // empty constructor
    }

    /**
     * Instantiates a new floating license checkout config.
     *
     * @param checkoutTime the checkout time
     */
    public FloatingLicenseCheckoutConfig(final int checkoutTime) {
        super();
        this.checkoutTime = checkoutTime;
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
     * Used only for the creation of customer licenses. Do not use this to set
     * ID!!!!
     */
    public void resetId() {
        this.id = 0;
    }

    /**
     * Gets the checkout time.
     *
     * @return the checkout time
     */
    public int getCheckoutTime() {
        return checkoutTime;
    }

    /**
     * Sets the checkout time.
     *
     * @param checkoutTime the new checkout time
     */
    public void setCheckoutTime(final int checkoutTime) {
        this.checkoutTime = checkoutTime;
    }

    /**
     * Gets the floating license config.
     *
     * @return the floating license config
     */
    public FloatingLicenseConfig getFloatingLicenseConfig() {
        return floatingLicenseConfig;
    }

    /**
     * Sets the floating license config.
     *
     * @param floatingLicenseConfig the new floating license config
     */
    public void setFloatingLicenseConfig(final FloatingLicenseConfig floatingLicenseConfig) {
        this.floatingLicenseConfig = floatingLicenseConfig;
    }

}

