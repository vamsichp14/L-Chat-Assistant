package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import javax.validation.constraints.NotBlank;

/**
 * The Class ProductProfile.
 *
 * @author amodm1
 */
@Entity
@Table(name = "PRODUCT_PROFILE")
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class ProductProfile {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The name. */
    @Column(unique = true, nullable = false)
    @NotBlank(message = "Profile name cannot be empty")
    private String name;

    /** The profile roles. */
    @OneToMany(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "PRODUCT_PROFILE_ID")
    @Column(nullable = true)
    private Set<ProfileRole> profileRoles = new HashSet<>();

    /** The features. */
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "product_profle_feature_join", joinColumns = @JoinColumn(name = "PRODUCT_PROFILE.ID"), inverseJoinColumns = @JoinColumn(name = "FEATURE.ID"))
    @Column(nullable = true)
    private Set<Feature> features = new HashSet<>();

    /** The profile authorizations. */
    @OneToMany(fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "PRODUCT_PROFILE_ID")
    @Column(nullable = true)
    private Set<ProfileAuthorization> profileAuthorizations = new HashSet<>();

    /** The floating license config. */
    @OneToMany(fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "PRODUCT_PROFILE_ID", nullable = true)
    private final Set<FloatingLicenseConfig> floatingLicenseConfig = new HashSet<>();

    /** The license pingback time. */
    @OneToOne(cascade = CascadeType.ALL, mappedBy = "productProfile", orphanRemoval = true)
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

    /** The version. */
    @Version
    private int version;

    private String uuid;

    /**
     * Instantiates a new product profile.
     */
    public ProductProfile() {
    }

    /**
     * this constructor is used to fetch ProdcutProfile for listing. This provides a
     * light weight approach
     *
     * @param id the id
     * @param name the name
     * @param isCustomerConfig the is customer config
     */
    public ProductProfile(final long id, final String name, final Boolean isCustomerConfig) {
        this.id = id;
        this.name = name;
        this.isCustomerConfig = isCustomerConfig;
    }

    /**
     * Instantiates a new product profile.
     *
     * @param name the name
     * @param profileRoles the profile roles
     * @param features the features
     * @param profileAuthorizations the profile authorizations
     */
    public ProductProfile(final String name, final Set<ProfileRole> profileRoles, final Set<Feature> features,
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
     * @param name the name
     * @param profileRoles the profile roles
     * @param features the features
     * @param profileAuthorizations the profile authorizations
     * @param licensePingbackTime the license pingback time
     */
    public ProductProfile(final String name, final Set<ProfileRole> profileRoles, final Set<Feature> features,
            final Set<ProfileAuthorization> profileAuthorizations, final LicensePingBackTime licensePingbackTime) {
        this(name, profileRoles, features, profileAuthorizations);
        if (null != licensePingbackTime) {
            this.licensePingbackTime = licensePingbackTime;
        }
    }

    /**
     * Gets the name.
     *
     * @return the name
     */
    public String getName() {
        return name;
    }

    /**
     * Sets the name.
     *
     * @param name the new name
     */
    public void setName(final String name) {
        this.name = name;
    }

    /**
     * Gets the profile roles.
     *
     * @return the profile roles
     */
    public Set<ProfileRole> getProfileRoles() {
        return (Set<ProfileRole>) (null != profileRoles ? new HashSet<>(profileRoles) : new HashSet<>());
    }

    /**
     * Sets the profile roles.
     *
     * @param profileRoles the new profile roles
     */
    public void setProfileRoles(final Set<ProfileRole> profileRoles) {
        this.profileRoles.clear();
        this.profileRoles.addAll(profileRoles);
    }

    /**
     * Gets the features.
     *
     * @return the features
     */
    public Set<Feature> getFeatures() {
        return (Set<Feature>) (null != features ? new HashSet<>(features) : new HashSet<>());
    }

    /**
     * Sets the features.
     *
     * @param features the new features
     */
    public void setFeatures(final Set<Feature> features) {
        this.features.clear();
        this.features.addAll(features);
    }

    /**
     * Gets the profile authorizations.
     *
     * @return the profile authorizations
     */
    public Set<ProfileAuthorization> getProfileAuthorizations() {
        return (Set<ProfileAuthorization>) (null != profileAuthorizations ? new HashSet<>(profileAuthorizations)
                : new HashSet<>());
    }

    /**
     * Sets the profile authorizations.
     *
     * @param profileAuthorizations the new profile authorizations
     */
    public void setProfileAuthorizations(final Set<ProfileAuthorization> profileAuthorizations) {
        this.profileAuthorizations.clear();
        this.profileAuthorizations.addAll(profileAuthorizations);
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
     * Set the id.
     *
     */
    public void setId(final long id) {
        this.id = id;
    }


    /**
     * Used only for the creation of customer licenses. Do not use this to set
     * ID!!!!
     */
    public void resetId() {
        this.id = 0;
    }

    /**
     * Sets the floating license config.
     *
     * @param floatingLicenseConfig the new floating license config
     */
    public void setFloatingLicenseConfig(Set<FloatingLicenseConfig> floatingLicenseConfig) {
        this.floatingLicenseConfig.clear();
        this.floatingLicenseConfig.addAll(floatingLicenseConfig);
    }

    /**
     * Gets the floating license config.
     *
     * @return the floating license config
     */
    public Set<FloatingLicenseConfig> getFloatingLicenseConfig() {
        return (Set<FloatingLicenseConfig>) (!floatingLicenseConfig.isEmpty() ? new HashSet<>(floatingLicenseConfig)
                : new HashSet<>());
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

    /**
     * Gets the license pingback time.
     *
     * @return the license pingback time
     */
    public LicensePingBackTime getLicensePingbackTime() {
        return licensePingbackTime;
    }

    /**
     * Sets the license pingback time.
     *
     * @param licensePingbackTime the new license pingback time
     */
    public void setLicensePingbackTime(final LicensePingBackTime licensePingbackTime) {
        this.licensePingbackTime = licensePingbackTime;
    }

    /**
     * Checks if is pingback time enabled.
     *
     * @return true, if is pingback time enabled
     */
    public boolean isPingbackTimeEnabled() {
        return isPingbackTimeEnabled;
    }

    /**
     * Sets the pingback time enabled.
     *
     * @param isPingbackTimeEnabled the new pingback time enabled
     */
    public void setPingbackTimeEnabled(final boolean isPingbackTimeEnabled) {
        this.isPingbackTimeEnabled = isPingbackTimeEnabled;
    }

    /**
     * Gets the version.
     *
     * @return the version
     */
    public int getVersion() {
        return version;
    }

    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }

}
