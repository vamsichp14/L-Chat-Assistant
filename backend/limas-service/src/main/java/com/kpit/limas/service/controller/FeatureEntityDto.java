package com.kpit.limas.service.controller;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.kpit.limas.dao.entity.AccessLevel;
import com.kpit.limas.dao.entity.FeatureVersion;
import com.kpit.limas.dao.entity.ProductProfile;
import java.util.HashSet;
import java.util.Set;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * The Class Feature.
 */
@Getter
@NoArgsConstructor
@ToString
@Setter
public class FeatureEntityDto {

    private long id;

    private java.sql.Timestamp versionTime;

    private String name;

    private String stringId;

    private FeatureEntityDto parent;

    private Set<FeatureEntityDto> children = new HashSet<>();

    private Set<FeatureVersion> featureVersion = new HashSet<>();

    private Set<AccessLevel> accessLevel = new HashSet<>();

    private Set<ProductProfile> productProfiles;

    
    /**
     * Default value is false. This value is set while exporting license
     */
    @JsonProperty("isCustomerConfig")
    private Boolean isCustomerConfig = false;

    /**
     * Instantiates a new feature.
     *
     * @param name the name
     * @param stringId the string id
     * @param parent the parent
     * @param children the children
     * @param featureVersions the feature versions
     * @param accessLevels the access levels
     */
    public FeatureEntityDto(final String name, final String stringId, final FeatureEntityDto parent, final Set<FeatureEntityDto> children,
            final Set<FeatureVersion> featureVersions, final Set<AccessLevel> accessLevels) {
        this.name = name;
        this.stringId = stringId;
        this.parent = parent;
        if (null != children) {
            this.children = children;
        }
        if (null != featureVersions) {
            this.featureVersion.addAll(featureVersion);
        }
        if (null != accessLevels) {
            this.accessLevel.addAll(accessLevels);
        }
    }
    
    /**
     * Used only for the creation of customer licenses. Do not use this to set
     * ID!!!!
     */
    public void resetId() {
        this.id = 0;
    }

}

