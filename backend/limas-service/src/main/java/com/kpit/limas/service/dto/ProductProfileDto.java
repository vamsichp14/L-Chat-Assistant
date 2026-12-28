package com.kpit.limas.service.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.kpit.limas.dao.entity.Feature;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.LicensePingBackTime;
import com.kpit.limas.dao.entity.ProfileAuthorization;
import com.kpit.limas.dao.entity.ProfileRole;
import jakarta.persistence.Version;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * The Class ProductProfile.
 *
 * @author amodm1
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class ProductProfileDto {

    /** The id. */
    private long id;

    /** The name. */
    private String name;

    /** The profile roles. */
    private Set<ProfileRole> profileRoles = new HashSet<>();

    /** The features. */
    private Set<Feature> features = new HashSet<>();

    /** The profile authorizations. */
    private Set<ProfileAuthorization> profileAuthorizations = new HashSet<>();

    /** The floating license config. */
    private Set<FloatingLicenseConfig> floatingLicenseConfig = new HashSet<>();

    /** The license pingback time. */
    private LicensePingBackTime licensePingbackTime;

    /**
     * Default value is false. This value is set while exporting license
     */
    @JsonProperty("isCustomerConfig")
    private Boolean isCustomerConfig = false;

    /**
     * Default value is false. This value is used for configuring pingback time.
     */
    private boolean isPingbackTimeEnabled = false;

    private String uuid;
    
    /** The version. */
    @Version
    private int version;

    /**
     * this constructor is used to fetch ProdcutProfile for listing. This provides a
     * light weight approach
     *
     * @param id               the id
     * @param name             the name
     * @param isCustomerConfig the is customer config
     */
    public ProductProfileDto(final long id, final String name, final Boolean isCustomerConfig) {
        this.id = id;
        this.name = name;
        this.isCustomerConfig = isCustomerConfig;
    }

    /**
     * Instantiates a new product profile.
     *
     * @param name                  the name
     * @param profileRoles          the profile roles
     * @param features              the features
     * @param profileAuthorizations the profile authorizations
     */
    public ProductProfileDto(final String name, final Set<ProfileRole> profileRoles, final Set<Feature> features,
            final Set<ProfileAuthorization> profileAuthorizations) {
        super();
        this.name = name;
        if (null != profileRoles) {
            this.profileRoles = profileRoles;
        }
        if (null != features) {
            this.features = features;
        }
        if (null != profileAuthorizations) {
            this.profileAuthorizations = profileAuthorizations;
        }
    }

    /**
     * Instantiates a new product profile.
     *
     * @param name                  the name
     * @param profileRoles          the profile roles
     * @param features              the features
     * @param profileAuthorizations the profile authorizations
     * @param licensePingbackTime   the license pingback time
     */
    public ProductProfileDto(final String name, final Set<ProfileRole> profileRoles, final Set<Feature> features,
            final Set<ProfileAuthorization> profileAuthorizations, final LicensePingBackTime licensePingbackTime) {
        this(name, profileRoles, features, profileAuthorizations);
        if (null != licensePingbackTime) {
            this.licensePingbackTime = licensePingbackTime;
        }
    }

    /**
     * Used only for the creation of customer licenses. Do not use this to set
     * ID!!!!
     */
    public void resetId() {
        this.id = 0;
    }
    
    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }

}
