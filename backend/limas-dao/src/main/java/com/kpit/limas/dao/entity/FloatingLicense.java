package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.util.Date;
import javax.validation.constraints.NotNull;

/**
 * The Class FloatingLicense.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@SuppressWarnings("squid:S107")
public class FloatingLicense extends FloatingLicenseDao {

    /** The floating license config id. */
    @Column(name = "FL_CONFIG_ID", nullable = false)
    @NotNull
    private long floatingLicenseConfigId;

    /** The product profile. */
    @ManyToOne
    @JoinColumn(name = "PRODUCT_PROFILE_ID", foreignKey = @ForeignKey(name = "FK_FL_PRODUCT_PROFILE_ID"))
    private ProductProfile productProfile;

    /** The profile role. */
    @ManyToOne
    @JoinColumn(name = "PROFILE_ROLE_ID", foreignKey = @ForeignKey(name = "FK_FL_PROFILE_ROLE_ID"))
    private ProfileRole profileRole;

    /**
     * Instantiates a new floating license.
     */
    public FloatingLicense() {
    }

    /**
     * Instantiates a new floating license.
     *
     * @param floatingLicenseConfigId the floating license config id
     * @param hardwareId              the hardware id
     * @param userId                  the user id
     * @param createdOn               the created on
     * @param expiringOn              the expiring on
     * @param enabled                 the enabled
     * @param productProfile          the product profile
     * @param profileRole             the profile role
     */
    public FloatingLicense(final long floatingLicenseConfigId, final String hardwareId, final long userId,
            final Date createdOn, final Date expiringOn, final boolean enabled, final ProductProfile productProfile,
            final ProfileRole profileRole) {
        super();
        this.floatingLicenseConfigId = floatingLicenseConfigId;
        this.setHardwareId(hardwareId);
        this.setUserId(userId);
        this.setCreatedOn(createdOn);
        this.setExpiringOn(expiringOn);
        this.setEnabled(enabled);
        this.productProfile = productProfile;
        this.profileRole = profileRole;

    }

    /**
     * Gets the floating license config id.
     *
     * @return the floating license config id
     */
    public long getFloatingLicenseConfigId() {
        return floatingLicenseConfigId;
    }

    /**
     * Sets the floating license config id.
     *
     * @param floatingLicenseConfigId the new floating license config id
     */
    public void setFloatingLicenseConfigId(final long floatingLicenseConfigId) {
        this.floatingLicenseConfigId = floatingLicenseConfigId;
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
    public void setProductProfile(ProductProfile productProfile) {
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
    public void setProfileRole(ProfileRole profileRole) {
        this.profileRole = profileRole;
    }
}
