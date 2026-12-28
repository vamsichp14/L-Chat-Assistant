package com.kpit.limas.dao.entity;

import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import jakarta.persistence.Column;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import java.util.Date;
import java.util.Objects;
import lombok.Getter;
import lombok.Setter;

/**
 * The Class UpdateReportDao.
 */
@MappedSuperclass
@SuppressFBWarnings(value = "FCCD_FIND_CLASS_CIRCULAR_DEPENDENCY", justification = "Circular dependency is intentional and managed in this specific design context")
public class UpdateReportDao {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Getter
    @Setter
    private long id;

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getFeatureId() {
        return featureId;
    }

    public void setFeatureId(String featureId) {
        this.featureId = featureId;
    }

    public String getFeatureVersion() {
        return featureVersion;
    }

    public void setFeatureVersion(String featureVersion) {
        this.featureVersion = featureVersion;
    }

    public String getHardwareId() {
        return hardwareId;
    }

    public void setHardwareId(String hardwareId) {
        this.hardwareId = hardwareId;
    }

    public int getStatus() {
        return status;
    }

    public void setStatus(int status) {
        this.status = status;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getCauseOfFailure() {
        return causeOfFailure;
    }

    public void setCauseOfFailure(String causeOfFailure) {
        this.causeOfFailure = causeOfFailure;
    }

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }

    /** The feature id. */
    @Getter
    @Setter
    private String featureId;

    /** The feature version. */
    @Getter
    @Setter
    private String featureVersion;

    /** The hardware id. */
    @Getter
    @Setter
    private String hardwareId;

    /** The status. */
    @Getter
    @Setter
    private int status;

    /** The type. */
    @Getter
    @Setter
    private String type;

    /** The created time. */
    @Getter(lombok.AccessLevel.NONE)
    @Setter(lombok.AccessLevel.NONE)
    private Date createdTime;

    /** The cause of failure. */
    @Column(columnDefinition = "text")
    @Getter
    @Setter
    private String causeOfFailure;

    /** The comments. */
    @Column(columnDefinition = "text")
    @Getter
    @Setter
    private String comments;

    /**
     * Gets the created time.
     *
     * @return the created time
     */
    public Date getCreatedTime() {
        return new Date(createdTime.getTime());
    }

    /**
     * Sets the created time.
     *
     * @param createdTime the new created time
     */
    public void setCreatedTime(Date createdTime) {
        this.createdTime = new Date(createdTime.getTime());
    }

    /**
     * Hash code.
     *
     * @return the int
     */
    public int objectHashCode() {
        return Objects.hash(featureId, featureVersion, status, type, hardwareId, createdTime, causeOfFailure, comments,
                id);
    }

    /**
     * objectEquals.
     *
     * @param obj  the new obj
     * @param type the new type
     * @return the boolean
     */
    public <T> boolean objectEquals(Object obj, Class<T> type) {
        UpdateReportDao other;
        if (type == UpdateReport.class) {
            other = UpdateReport.class.cast(obj);
        } else {
            other = UpdateReportHistory.class.cast(obj);
        }
        if (getStatus() != other.getStatus()) {
            return false;
        }
        return getId() == other.getId() && checkHardwareAndCreatedTimeAndTypeEquals(other)
                && checkCauseOfFailureAndCommentsEquals(other) && checkFeatureEquals(other);
    }

    private boolean checkHardwareAndCreatedTimeAndTypeEquals(UpdateReportDao other) {
        if (getType() == null) {
            if (other.getType() != null) {
                return false;
            }
        } else if (!getType().equals(other.getType())) {
            return false;
        }
        if (getHardwareId() == null) {
            if (other.getHardwareId() != null) {
                return false;
            }
        } else if (!getHardwareId().equals(other.getHardwareId())) {
            return false;
        }
        return getCreatedTime().equals(other.getCreatedTime());
    }

    private boolean checkCauseOfFailureAndCommentsEquals(UpdateReportDao other) {
        if (getCauseOfFailure() == null) {
            if (other.getCauseOfFailure() != null) {
                return false;
            }
        } else if (!getCauseOfFailure().equals(other.getCauseOfFailure())) {
            return false;
        }
        if (getComments() == null) {
            if (other.getComments() != null) {
                return false;
            }
        } else if (!getComments().equals(other.getComments())) {
            return false;
        }
        return true;
    }

    private boolean checkFeatureEquals(UpdateReportDao other) {
        if (getFeatureId() == null) {
            if (other.getFeatureId() != null) {
                return false;
            }
        } else if (!getFeatureId().equals(other.getFeatureId())) {
            return false;
        }
        if (getFeatureVersion() == null) {
            if (other.getFeatureVersion() != null) {
                return false;
            }
        } else if (!getFeatureVersion().equals(other.getFeatureVersion())) {
            return false;
        }
        return true;
    }
}
