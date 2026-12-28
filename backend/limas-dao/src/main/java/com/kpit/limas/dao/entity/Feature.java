package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonIgnore;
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
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.persistence.Version;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import javax.validation.Valid;
import javax.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * The Class Feature.
 */
@Getter
@NoArgsConstructor
@Entity
@Table(name = "FEATURE", uniqueConstraints = {
    @UniqueConstraint(columnNames = { "name", "stringId" }, name = "UK_F_NAME_ID"),
    @UniqueConstraint(columnNames = { "name", }, name = "UK_F_NAME"),
    @UniqueConstraint(columnNames = { "stringId" }, name = "UK_F_ID") })
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class Feature {

    public java.sql.Timestamp getVersionTime() {
        return versionTime;
    }

    public void setVersionTime(java.sql.Timestamp timestamp) {
        versionTime = timestamp;
    }

    public String getName() {
        return name;
    }

    public String getStringId() {
        return stringId;
    }

    public Feature getParent() {
        return parent;
    }

    public Set<Feature> getChildren() {
        return children;
    }

    public Set<FeatureVersion> getFeatureVersion() {
        return featureVersion;
    }

    public Set<AccessLevel> getAccessLevel() {
        return accessLevel;
    }

    public Set<ProductProfile> getProductProfiles() {
        return productProfiles;
    }

    public Boolean getIsCustomerConfig() {
        return isCustomerConfig;
    }

    public long getId() {
        return id;
    }

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The version time. */
    @Version
    private java.sql.Timestamp versionTime;

    /** The name. */
    @Column(nullable = false)
    @NotBlank(message = "Feature name cannot be empty")
    private String name;

    /** The string id. */
    @Column(nullable = false)
    @NotBlank(message = "Feature id cannot be empty")
    private String stringId;

    /** The parent. */
    @ManyToOne(optional = true)
    private Feature parent;

    /** The children. */
    @OneToMany(cascade = CascadeType.REMOVE, mappedBy = "parent", fetch = FetchType.LAZY)
    private Set<Feature> children = new HashSet<>();

    /** The feature version. */
    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    @JoinColumn(name = "FEATURE_ID")
    @Valid
    private final Set<FeatureVersion> featureVersion = new HashSet<>();

    /** The access level. */
    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    @JoinColumn(name = "FEATURE_ID")
    @Valid
    private final Set<AccessLevel> accessLevel = new HashSet<>();

    /** The product profiles. */
    @ManyToMany(mappedBy = "features", fetch = FetchType.LAZY)
    @JsonIgnore
    private Set<ProductProfile> productProfiles;

    /**
     * Default value is false. This value is set while exporting license
     */
    @JsonProperty("isCustomerConfig")
    private Boolean isCustomerConfig = false;

    private String uuid;
    
    /**
     * Instantiates a new feature.
     *
     * @param name            the name
     * @param stringId        the string id
     * @param parent          the parent
     * @param children        the children
     * @param featureVersions the feature versions
     * @param accessLevels    the access levels
     */
    public Feature(final String name, final String stringId, final Feature parent, final Set<Feature> children,
            final Set<FeatureVersion> featureVersions, final Set<AccessLevel> accessLevels) {
        this.name = name;
        this.stringId = stringId;
        this.parent = parent;
        if (null != children) {
            this.children = children;
        }
                if (null != featureVersions) {
            this.featureVersion.addAll(featureVersions);
        }
        if (null != accessLevels) {
            this.accessLevel.addAll(accessLevels);
        }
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
     * Sets the parent.
     *
     * @param parent the new parent
     */
    public void setParent(final Feature parent) {
        this.parent = parent;
    }

    /**
     * Sets the children.
     *
     * @param children the new children
     */
    public void setChildren(final Set<Feature> children) {
        this.children.clear();
        this.children.addAll(children);
    }

    /**
     * Sets the feature version.
     *
     * @param featureVersion the new feature version
     */
    public void setFeatureVersion(final Set<FeatureVersion> featureVersion) {
        this.featureVersion.clear();
        this.featureVersion.addAll(featureVersion);
    }

    /**
     * Sets the access level.
     *
     * @param accessLevel the new access level
     */
    public void setAccessLevel(Set<AccessLevel> accessLevel) {
        this.accessLevel.clear();
        this.accessLevel.addAll(accessLevel);
    }

    /**
     * Used only for the creation of customer licenses. Do not use this to set
     * ID!!!!
     */
    public void resetId() {
        this.id = 0;
    }

    /**
     * Sets the string id.
     *
     * @param stringId the new string id
     */
    public void setStringId(String stringId) {
        this.stringId = stringId;
    }

    /**
     * Sets the product profiles.
     *
     * @param productProfiles the new product profiles
     */
    public void setProductProfiles(Set<ProductProfile> productProfiles) {
        this.productProfiles = productProfiles;
    }

    /**
     * Sets the checks if is customer config.
     *
     * @param isCustomerConfig the new checks if is customer config
     */
    public void setIsCustomerConfig(final Boolean isCustomerConfig) {
        this.isCustomerConfig = isCustomerConfig;
    }

    public void setId(long id) {
        this.id = id;
    }

    @Override
    public String toString() {
        return "Feature [id=" + id + ", versionTime=" + versionTime + ", name=" + name + ", stringId=" + stringId
                + ", children=" + children + ", isCustomerConfig=" + isCustomerConfig + "]";
    }

    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }

}

