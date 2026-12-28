package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Version;
import java.util.Date;
import java.util.HashSet;
import java.util.Set;
import lombok.NoArgsConstructor;

/**
 * The Class FloatingLicenseConfig.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@SuppressWarnings("PMD.TooManyFields")
@NoArgsConstructor
public class FloatingLicenseConfig {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The maintenance date. */
    private Date maintenanceDate;

    /** The created date. */
    private Date createdDate;
    
    /** The version id. */
    @Version
    private long versionId;

    /** The modified date. */
    private Date modifiedDate;
    
    /** The enabled. */
    private boolean enabled;

    /** The expiration date. */
    private Date expirationDate;

    /** The group. */
    @ManyToOne
    @JoinColumn(name = "GROUP_ID", foreignKey = @ForeignKey(name = "FK_GROUP_ID"))
    private Group group;

    /** The product profile. */
    @ManyToOne
    @JoinColumn(name = "PRODUCT_PROFILE_ID", foreignKey = @ForeignKey(name = "FK_FLC_PRODUCT_PROFILE_ID"))
    private ProductProfile productProfile;

    /** The profile role. */
    @ManyToOne
    @JoinColumn(name = "PROFILE_ROLE_ID", foreignKey = @ForeignKey(name = "FK_FLC_PROFILE_ROLE_ID"))
    private ProfileRole profileRole;

    /** The system user. */
    @ManyToOne
    @JoinColumn(name = "SYSTEM_USER_ID", foreignKey = @ForeignKey(name = "FK_FLC_SYSTEM_USER"))
    private SystemUser systemUser;

    /** The number of licenses. */
    private int numberOfLicenses;

    /** The number of occupied licenses. */
    private int numberOfOccupiedLicenses;

    /** The max checkout time in hours. */
    private int maxCheckoutTimeInHours;

    /** The available for checkout. */
    private boolean availableForCheckout;

    /** The floating licenses. */
    @OneToMany(fetch = FetchType.LAZY, orphanRemoval = true)
    @JoinColumn(name = "FL_CONFIG_ID")
    @Column(nullable = true)
    private Set<FloatingLicense> floatingLicenses = new HashSet<>();

    /** The floating license checkout configs. */
    @OneToMany(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "FL_CONFIG_ID")
    @Column(nullable = true)
    private Set<FloatingLicenseCheckoutConfig> floatingLicenseCheckoutConfigs = new HashSet<>();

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
     * Gets the number of licenses.
     *
     * @return the number of licenses
     */
    public int getNumberOfLicenses() {
        return numberOfLicenses;
    }

    /**
     * Sets the number of licenses.
     *
     * @param numberOfLicenses the new number of licenses
     */
    public void setNumberOfLicenses(final int numberOfLicenses) {
        this.numberOfLicenses = numberOfLicenses;
    }

    /**
     * Gets the number of occupied licenses.
     *
     * @return the number of occupied licenses
     */
    public int getNumberOfOccupiedLicenses() {
        return floatingLicenses.size();
    }

    /**
     * Sets the number of occupied licenses.
     *
     * @param numberOfOccupiedLicenses the new number of occupied licenses
     */
    public void setNumberOfOccupiedLicenses(final int numberOfOccupiedLicenses) {
        this.numberOfOccupiedLicenses = numberOfOccupiedLicenses;
    }

    /**
     * Gets the max checkout time in hours.
     *
     * @return the max checkout time in hours
     */
    public int getMaxCheckoutTimeInHours() {
        return maxCheckoutTimeInHours;
    }

    /**
     * Sets the max checkout time in hours.
     *
     * @param maxCheckoutTimeInHours the new max checkout time in hours
     */
    public void setMaxCheckoutTimeInHours(final int maxCheckoutTimeInHours) {
        this.maxCheckoutTimeInHours = maxCheckoutTimeInHours;
    }

    /**
     * Gets the group.
     *
     * @return the group
     */
    public Group getGroup() {
        return group;
    }

    /**
     * Sets the group.
     *
     * @param group the new group
     */
    public void setGroup(final Group group) {
        this.group = group;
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
     * Gets the system user.
     *
     * @return the system user
     */
    public SystemUser getSystemUser() {
        return systemUser;
    }

    /**
     * Sets the system user.
     *
     * @param systemUser the new system user
     */
    public void setSystemUser(final SystemUser systemUser) {
        this.systemUser = systemUser;
    }

    /**
     * Gets the version id.
     *
     * @return the version id
     */
    public long getVersionId() {
        return versionId;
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
     * Gets the floating licenses.
     *
     * @return the floating licenses
     */
    public Set<FloatingLicense> getFloatingLicenses() {
        return floatingLicenses;
    }

    /**
     * Checks if is available for checkout.
     *
     * @return true, if is available for checkout
     */
    public boolean isAvailableForCheckout() {
        return availableForCheckout;
    }

    /**
     * Sets the available for checkout.
     *
     * @param availableForCheckout the new available for checkout
     */
    public void setAvailableForCheckout(final boolean availableForCheckout) {
        this.availableForCheckout = availableForCheckout;
    }

    /**
     * Gets the floating license checkout configs.
     *
     * @return the floating license checkout configs
     */
    public Set<FloatingLicenseCheckoutConfig> getFloatingLicenseCheckoutConfigs() {
        return floatingLicenseCheckoutConfigs;
    }

    /**
     * Sets the floating license checkout configs.
     *
     * @param floatingLicenseCheckoutConfigs the new floating license checkout
     *                                       configs
     */
    public void setFloatingLicenseCheckoutConfigs(
            final Set<FloatingLicenseCheckoutConfig> floatingLicenseCheckoutConfigs) {
        this.floatingLicenseCheckoutConfigs = floatingLicenseCheckoutConfigs;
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
     * Number of occupied license.
     *
     * @return the int
     */
    public int numberOfOccupiedLicense() {
        return this.numberOfOccupiedLicenses;
    }
}
