package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import jakarta.persistence.UniqueConstraint;
import java.time.ZonedDateTime;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Pattern;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;


/**
 * The Class FeatureVersion.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@ToString
@Table(name = "FEATURE_VERSION", uniqueConstraints = {
    @UniqueConstraint(columnNames = { "featureVersion", "FEATURE_ID" }, name = "UK_FV_VERSION_FEATURE_ID") })
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@SuppressWarnings("java:S1700")
public class FeatureVersion {

    public void setId(long id) {
        this.id = id;
    }

    public void setVersion(long version) {
        this.version = version;
    }

    public void setUpdateFileReference(String updateFileReference) {
        this.updateFileReference = updateFileReference;
    }

    public void setDataUpdate(boolean isDataUpdate) {
        this.isDataUpdate = isDataUpdate;
    }

    public void setUpdateComment(String updateComment) {
        this.updateComment = updateComment;
    }

    public void setSystemUser(SystemUser systemUser) {
        this.systemUser = systemUser;
    }

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The version. */
    //@Version
    private long version;

    /** The feature version (e.g. 1.0.0) */
    @NotBlank(message = "Feature version name cannot be empty")
    @Pattern(regexp = "^(\\d+)(\\.\\d+)(\\.\\d+)(\\..+)?$")
    @Column(name = "featureVersion")
    private String featureVersion;

    /** The feature id. */
    @Column(name = "FEATURE_ID")
    private long featureId;

    public void setFeatureVersion(String featureVersion) {
        this.featureVersion = featureVersion;
    }

    public void setFeatureId(long featureId) {
        this.featureId = featureId;
    }

    /** The update file reference. */
    private String updateFileReference;

    /** The is data update. */
    private boolean isDataUpdate;    
    
    /** The update comment. */
    @Column(columnDefinition = "longtext")
    private String updateComment;

    /** The size. */
    @Column(columnDefinition = "BIGINT DEFAULT 0")
    private long size;

    /** The available version date. */
    @JsonProperty
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss.SSSXXX")
    private ZonedDateTime availableVersionDate;

    /** The upload updates. */
    @Transient
    private boolean uploadUpdates;

    /** The system user. */
    @ManyToOne
    @JoinColumn(name = "SYSTEM_USER_ID", foreignKey = @ForeignKey(name = "FK_SYSTEM_USER"))
    private SystemUser systemUser;

    /**
     * Instantiates a new feature version.
     *
     * @param featureVersion the feature version
     * @param featureId the feature id
     */
    public FeatureVersion(final String featureVersion, final long featureId) {
        super();
        this.featureVersion = featureVersion;
        this.featureId = featureId;
    }

    public long getId() {
        return id;
    }

    public long getVersion() {
        return version;
    }

    public String getFeatureVersion() {
        return featureVersion;
    }

    public long getFeatureId() {
        return featureId;
    }

    public String getUpdateFileReference() {
        return updateFileReference;
    }

    public boolean isDataUpdate() {
        return isDataUpdate;
    }

    public String getUpdateComment() {
        return updateComment;
    }

    public SystemUser getSystemUser() {
        return systemUser;
    }

    /**
     * Instantiates a new feature version.
     *
     * @param featureVersion the feature version
     * @param featureId the feature id
     * @param updateFileReference the update file reference
     * @param isDataUpdate the is data update
     */
    public FeatureVersion(final String featureVersion, final long featureId, final String updateFileReference,
            final boolean isDataUpdate) {
        this(featureVersion, featureId);
        this.updateFileReference = updateFileReference;
        this.isDataUpdate = isDataUpdate;

    }

    /**
     * Instantiates a new feature version.
     *
     * @param featureVersion the feature version
     * @param featureId the feature id
     * @param updateFileReference the update file reference
     * @param isDataUpdate the is data update
     * @param updateComment the update comment
     */
    public FeatureVersion(final String featureVersion, final long featureId, final String updateFileReference,
            final boolean isDataUpdate, final String updateComment) {
        this(featureVersion, featureId);
        this.updateFileReference = updateFileReference;
        this.isDataUpdate = isDataUpdate;
        this.updateComment = updateComment;

    }
    
    /**
     * Used only for the creation of customer licenses. Do not use this to set
     * ID!!!!
     */
    public void resetId() {
        this.id = 0;
    }
}

