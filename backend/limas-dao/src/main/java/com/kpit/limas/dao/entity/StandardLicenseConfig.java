package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import com.kpit.limas.dao.config.entity.CustomerConfig;
import jakarta.persistence.Entity;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.util.Date;

/**
 * The Class StandardLicenseConfig.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@SuppressWarnings("PMD.ExcessiveParameterList")
public class StandardLicenseConfig extends LicenseConfigDao {

    /** The customer config. */
    @ManyToOne
    @JoinColumn(name = "CUSTOMER_CONFIG_ID", foreignKey = @ForeignKey(name = "FK_CUSTOMER_CONFIG_ID"))
    private CustomerConfig customerConfig;

    /** The customer. */
    @ManyToOne
    @JoinColumn(name = "CUSTOMER_ID", foreignKey = @ForeignKey(name = "FK_CUSTOMER_ID"))
    private Customer customer;

    /** The product profile. */
    @ManyToOne
    @JoinColumn(name = "PRODUCT_PROFILE_ID", foreignKey = @ForeignKey(name = "FK_SLC_PRODUCT_PROFILE_ID"))
    private ProductProfile productProfile;

    /** The profile role. */
    @ManyToOne
    @JoinColumn(name = "PROFILE_ROLE_ID", foreignKey = @ForeignKey(name = "FK_SLC_PROFILE_ROLE_ID"))
    private ProfileRole profileRole;

    /** The system user. */
    @ManyToOne
    @JoinColumn(name = "SYSTEM_USER_ID", foreignKey = @ForeignKey(name = "FK_SLC_SYSTEM_USER"))
    private SystemUser systemUser;

    /**
     * Default value is false. This value is set while exporting license
     */
    @JsonProperty("isCustomerConfig")
    private Boolean isCustomerConfig = false;

    /**
     * Instantiates a new standard license config.
     */
    public StandardLicenseConfig() {
    }

    /**
     * Instantiates a new standard license config.
     *
     * @param enabled          the enabled
     * @param expirationDate   the expiration date
     * @param maintenanceDate  the maintenance date
     * @param customerConfig   the customer config
     * @param customer         the customer
     * @param productProfile   the product profile
     * @param profileRole      the profile role
     * @param systemUser       the system user
     * @param numberOfLicenses the number of licenses
     * @param createdDate      the created date
     * @param modifiedDate     the modified date
     */
    @SuppressWarnings("squid:S107")
    public StandardLicenseConfig(final boolean enabled, final Date expirationDate, final Date maintenanceDate,
        final CustomerConfig customerConfig, final Customer customer, final ProductProfile productProfile,
        final ProfileRole profileRole, final SystemUser systemUser, final int numberOfLicenses,
            final Date createdDate, final Date modifiedDate) {
        super();
        this.setEnabled(enabled);
        this.setExpirationDate(expirationDate);
        this.setMaintenanceDate(maintenanceDate);
        this.customerConfig = customerConfig;
        this.customer = customer;
        this.productProfile = productProfile;
        this.profileRole = profileRole;
        this.systemUser = systemUser;
        this.setNumberOfLicenses(numberOfLicenses);
        this.setCreatedDate(createdDate);
        this.setModifiedDate(modifiedDate);
    }

    /**
     * Gets the customer config.
     *
     * @return the customer config
     */
    public CustomerConfig getCustomerConfig() {
        return customerConfig;
    }

    /**
     * Sets the customer config.
     *
     * @param customerConfig the new customer config
     */
    public void setCustomerConfig(final CustomerConfig customerConfig) {
        this.customerConfig = customerConfig;
    }

    /**
     * Gets the customer.
     *
     * @return the customer
     */
    public Customer getCustomer() {
        return customer;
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
     * Gets the product profile.
     *
     * @return the product profile
     */
    public ProductProfile getProductProfile() {
        return productProfile;
    }

    /**
     * Sets the customer.
     *
     * @param customer the new customer
     */
    public void setCustomer(final Customer customer) {
        this.customer = customer;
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
     * Gets the checks if is customer config.
     *
     * @return the checks if is customer config
     */
    public Boolean getIsCustomerConfig() {
        return isCustomerConfig;
    }

    /**
     * Sets the checks if is customer config.
     *
     * @param isCustomerConfig the new checks if is customer config
     */
    public void setIsCustomerConfig(final Boolean isCustomerConfig) {
        this.isCustomerConfig = isCustomerConfig;
    }

    @Override
    public int hashCode() {
        final var prime = 31;
        int result = objectHashCode();
        result = prime * result + ((productProfile == null) ? 0 : productProfile.hashCode());
        return prime * result + ((profileRole == null) ? 0 : profileRole.hashCode());
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (!super.equals(obj)) {
            return false;
        }
        if (getClass() != obj.getClass()) {
            return false;
        }
        if (objectEquals(obj)) {
            final StandardLicenseConfig other = (StandardLicenseConfig) obj;
            return isCustomerConfig.equals(other.isCustomerConfig) && checkProfileEquals(other) && checkSysUserEquals(other) && checkCustomerEquals(other);
        }
        return true;
    }

    private boolean checkSysUserEquals(StandardLicenseConfig other) {
        if (systemUser == null) {
            if (other.systemUser != null) {
                return false;
            }
        } else if (!systemUser.equals(other.systemUser)) {
            return false;
        }
        return true;
    }

    /**
     * checkCustomerEquals.
     *
     * @param other of standard config
     * @return the boolean
     */
    public boolean checkCustomerEquals(StandardLicenseConfig other) {
        if (customer == null) {
            if (other.customer != null) {
                return false;
            }
        } else if (!customer.equals(other.customer)) {
            return false;
        }
        if (customerConfig == null) {
            if (other.customerConfig != null) {
                return false;
            }
        } else if (!customerConfig.equals(other.customerConfig)) {
            return false;
        }
        return true;
    }

    /**
     * checkProfileEquals.
     *
     * @param other of standard config
     * @return the boolean
     */
    public boolean checkProfileEquals(StandardLicenseConfig other) {
        if (productProfile == null) {
            if (other.productProfile != null) {
                return false;
            }
        } else if (!productProfile.equals(other.productProfile)) {
            return false;
        }
        if (profileRole == null) {
            if (other.profileRole != null) {
                return false;
            }
        } else if (!profileRole.equals(other.profileRole)) {
            return false;
        }
        return true;
    }
}
