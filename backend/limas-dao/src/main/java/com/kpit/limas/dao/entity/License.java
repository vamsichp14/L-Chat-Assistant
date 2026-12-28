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
import jakarta.persistence.PrePersist;
import java.util.Date;


/**
 * The Class License.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@SuppressWarnings("squid:S107")
public class License {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The hardware id. */
    @ManyToOne
    @JoinColumn(name = "HARDWARE_ID", foreignKey = @ForeignKey(name = "FK_HARDWARE_ID"))
    private HardwareId hardwareId;

    /** The user. */
    @ManyToOne
    @JoinColumn(name = "USER_ID", foreignKey = @ForeignKey(name = "FK_USER_ID"))
    private User user;

    /** The expiration date. */
    private Date expirationDate;

    /** The maintenance date. */
    private Date maintenanceDate;

    /** The enabled. */
    private boolean enabled = true;

    /** The product profile. */
    @ManyToOne
    @JoinColumn(name = "PRODUCT_PROFILE_ID", foreignKey = @ForeignKey(name = "FK_PRODUCT_PROFILE_ID"))
    private ProductProfile productProfile;

    /** The profile role. */
    @ManyToOne
    @JoinColumn(name = "PROFILE_ROLE_ID", foreignKey = @ForeignKey(name = "FK_PROFILE_ROLE_ID"))
    private ProfileRole profileRole;

    /** The created date. */
    private Date createdDate;

    /** The modified date. */
    private Date modifiedDate;

    /**
     * Instantiates a new license.
     */
    public License() {
    }

    /**
     * Instantiates a new license.
     *
     * @param hardwareId the hardware id
     * @param user the user
     * @param expirationDate the expiration date
     * @param maintenanceDate the maintenance date
     * @param enabled the enabled
     * @param productProfile the product profile
     * @param profileRole the profile role
     * @param createdDate the created date
     * @param modifiedDate the modified date
     */
    public License(final HardwareId hardwareId, final User user, final Date expirationDate, final Date maintenanceDate,
            final boolean enabled, final ProductProfile productProfile, final ProfileRole profileRole,
            final Date createdDate, final Date modifiedDate) {
        super();
        this.hardwareId = hardwareId;
        this.user = user;
        this.expirationDate = expirationDate;
        this.maintenanceDate = maintenanceDate;
        this.enabled = enabled;
        this.productProfile = productProfile;
        this.profileRole = profileRole;
        this.createdDate = createdDate;
        this.modifiedDate = modifiedDate;
    }

    /**
     * Gets the hardware id.
     *
     * @return the hardware id
     */
    public HardwareId getHardwareId() {
        return hardwareId;
    }

    /**
     * Sets the hardware id.
     *
     * @param hardwareId the new hardware id
     */
    public void setHardwareId(final HardwareId hardwareId) {
        this.hardwareId = hardwareId;
    }

    /**
     * Gets the user.
     *
     * @return the user
     */
    public User getUser() {
        return user;
    }

    /**
     * Sets the user.
     *
     * @param user the new user
     */
    public void setUser(final User user) {
        this.user = user;
    }

    /**
     * Gets the expiration date.
     *
     * @return the expiration date
     */
    public Date getExpirationDate() {
        return expirationDate;
    }

    /**
     * Sets the expiration date.
     *
     * @param expirationDate the new expiration date
     */
    public void setExpirationDate(final Date expirationDate) {
        this.expirationDate = expirationDate;
    }

    /**
     * Gets the maintenance date.
     *
     * @return the maintenance date
     */
    public Date getMaintenanceDate() {
        return maintenanceDate;
    }

    /**
     * Sets the maintenance date.
     *
     * @param maintenanceDate the new maintenance date
     */
    public void setMaintenanceDate(final Date maintenanceDate) {
        this.maintenanceDate = maintenanceDate;
    }

    /**
     * Checks if is enabled.
     *
     * @return true, if is enabled
     */
    public boolean isEnabled() {
        return enabled;
    }

    /**
     * Sets the enabled.
     *
     * @param enabled the new enabled
     */
    public void setEnabled(final boolean enabled) {
        this.enabled = enabled;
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

    /**
     * Gets the profile role.
     *
     * @return the profile role
     */
    public ProfileRole getProfileRole() {
        return profileRole;
    }

    /**
     * Sets the profile role.
     *
     * @param profileRole the new profile role
     */
    public void setProfileRole(final ProfileRole profileRole) {
        this.profileRole = profileRole;
    }

    /**
     * Gets the created date.
     *
     * @return the created date
     */
    public Date getCreatedDate() {
        return createdDate;
    }

    /**
     * Sets the created date.
     *
     * @param createdDate the new created date
     */
    public void setCreatedDate(final Date createdDate) {
        this.createdDate = createdDate;
    }

    /**
     * Gets the modified date.
     *
     * @return the modified date
     */
    public Date getModifiedDate() {
        return modifiedDate;
    }

    /**
     * Sets the modified date.
     *
     * @param modifiedDate the new modified date
     */
    public void setModifiedDate(final Date modifiedDate) {
        this.modifiedDate = modifiedDate;
    }

    /**
     * Pre persist.
     */
    @PrePersist
    public void prePersist() {
        // We set default value in case if the value is not set yet.
        if (this.createdDate == null) {
            this.createdDate = new Date();
        }
        if (this.modifiedDate == null) {
            this.modifiedDate = new Date();
        }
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
