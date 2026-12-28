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
import jakarta.persistence.OneToOne;


/**
 * The Class LicensePingBackTime.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class LicensePingBackTime {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The pingback time. */
    private int pingbackTime;

    /** The product profile. */
    @OneToOne
    @JoinColumn(name = "PRODUCT_PROFILE_ID", foreignKey = @ForeignKey(name = "FK_PR_PRODUCT_PROFILE_ID"))
    private ProductProfile productProfile;

    /**
     * Instantiates a new license ping back time.
     */
    public LicensePingBackTime() {
        // empty constructor
    }

    /**
     * Instantiates a new license ping back time.
     *
     * @param pingbackTime the pingback time
     */
    public LicensePingBackTime(final int pingbackTime) {
        super();
        this.pingbackTime = pingbackTime;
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
     * Gets the pingback time.
     *
     * @return the pingback time
     */
    public int getPingbackTime() {
        return pingbackTime;
    }

    /**
     * Sets the pingback time.
     *
     * @param pingbackTime the new pingback time
     */
    public void setPingbackTime(final int pingbackTime) {
        this.pingbackTime = pingbackTime;
    }

    /**
     * Gets the product profile.
     *
     * @return the product profile
     */
    public ProductProfile getProductProfile() {
        return productProfile;
    }

    /**
     * Sets the product profile.
     *
     * @param productProfile the new product profile
     */
    public void setProductProfile(final ProductProfile productProfile) {
        this.productProfile = productProfile;
    }
}
