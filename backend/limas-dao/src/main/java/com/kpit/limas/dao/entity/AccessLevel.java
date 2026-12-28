package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.persistence.Version;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * AccessLevel class will provide data.
 *
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "ACCESS_LEVEL", uniqueConstraints = {
    @UniqueConstraint(columnNames = { "accessLevelName", "accessLevelId",
        "FEATURE_ID" }, name = "UK_AC_LE_ID_NAME_FEAT_ID"),
    @UniqueConstraint(columnNames = { "accessLevelId", "FEATURE_ID" }, name = "UK_AC_LE_ID_FEAT_ID"),
    @UniqueConstraint(columnNames = { "accessLevelName", "FEATURE_ID" }, name = "UK_AC_LE_NAME_FEAT_ID") })
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class AccessLevel {

    public void setId(long id) {
        this.id = id;
    }

    public void setVersion(int version) {
        this.version = version;
    }

    public void setAccessLevelName(String accessLevelName) {
        this.accessLevelName = accessLevelName;
    }

    public void setAccessLevelId(long accessLevelId) {
        this.accessLevelId = accessLevelId;
    }

    public void setFeatureId(long featureId) {
        this.featureId = featureId;
    }

    public long getId() {
        return id;
    }

    public int getVersion() {
        return version;
    }

    public String getAccessLevelName() {
        return accessLevelName;
    }

    public long getAccessLevelId() {
        return accessLevelId;
    }

    public long getFeatureId() {
        return featureId;
    }

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The version. */
    @Version
    private int version;

    /** The access level name. */
    @NotBlank(message = "Access level name cannot be empty")
    @Size(max = 200) // updated length count validation same as limas web
    private String accessLevelName;

    /** The access level id. */
    private long accessLevelId;

    /** The feature id. */
    @Column(name = "FEATURE_ID")
    private long featureId;

    /**
     * Used only for the creation of customer licenses. Do not use this to set
     * ID!!!!
     */
    public void resetId() {
        this.id = 0;
    }

}
