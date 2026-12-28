package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import java.util.Date;

/**
 * The Class UpdateReportHistory.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@SuppressWarnings("squid:S107")
public class UpdateReportHistory extends UpdateReportDao {

    /** The user. */
    @Column(name = "[user]")
    private String user;

    /** The system user id. */
    private String systemUserId;

    /**
     * Instantiates a new update report history.
     */
    public UpdateReportHistory() {
    }

    /**
     * Instantiates a new update report history.
     *
     * @param featureId the feature id
     * @param featureVersion the feature version
     * @param hardwareId the hardware id
     * @param status the status
     * @param type the type
     * @param user the user
     * @param createdTime the created time
     * @param causeOfFailure the cause of failure
     * @param systemUserId the system user id
     * @param comments the comments
     */
    public UpdateReportHistory(final String featureId, final String featureVersion, final String hardwareId,
            final int status, final String type, final String user, final Date createdTime, final String causeOfFailure,
            final String systemUserId, final String comments) {
        super();
        this.setFeatureId(featureId);
        this.setFeatureVersion(featureVersion);
        this.setHardwareId(hardwareId);
        this.setStatus(status);
        this.setType(type); 
        this.user = user;
        this.setCreatedTime(createdTime);
        this.setCauseOfFailure(causeOfFailure);
        this.systemUserId = systemUserId;
        this.setComments(comments);
    }

    /**
     * Gets the user.
     *
     * @return the user
     */
    public String getUser() {
        return user;
    }

    /**
     * Sets the user.
     *
     * @param user the new user
     */
    public void setUser(final String user) {
        this.user = user;
    }

    /**
     * Gets the system user.
     *
     * @return the system user
     */
    public String getSystemUser() {
        return systemUserId;
    }

    /**
     * Sets the system user.
     *
     * @param systemUserId the new system user
     */
    public void setSystemUser(final String systemUserId) {
        this.systemUserId = systemUserId;
    }

    @Override
    public int hashCode() {
        final var prime = 31;
        int result = super.objectHashCode();
        result = prime * result + ((systemUserId == null) ? 0 : systemUserId.hashCode());
        return prime * result + ((user == null) ? 0 : user.hashCode());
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
        return super.objectEquals(obj, UpdateReportHistory.class) && checkUserEquals(obj);
    }

    private boolean checkUserEquals(Object obj) {
        final UpdateReportHistory other = UpdateReportHistory.class.cast(obj);
        if (systemUserId == null) {
            if (other.systemUserId != null) {
                return false;
            }
        } else if (!systemUserId.equals(other.systemUserId)) {
            return false;
        }
        if (user == null) {
            if (other.user != null) {
                return false;
            }
        } else if (!user.equals(other.user)) {
            return false;
        }
        return true;
    }
}
