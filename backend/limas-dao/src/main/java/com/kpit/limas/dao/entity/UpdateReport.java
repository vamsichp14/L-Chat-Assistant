package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Entity;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.NoArgsConstructor;

/**
 * The Class UpdateReport.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@NoArgsConstructor
public class UpdateReport extends UpdateReportDao {

    /** The user. */
    @ManyToOne
    @JoinColumn(name = "USER_ID", foreignKey = @ForeignKey(name = "FK_UR_USER_ID"))
    private User user;

    /** The system user. */
    @ManyToOne
    @JoinColumn(name = "SYSTEM_USER_ID", foreignKey = @ForeignKey(name = "FK_UR_SYSTEM_USER"))
    private SystemUser systemUser;

    /**
     * Gets the user.
     *
     * @return the user
     */
    public User getUser() {
        return user;
    }

    /**
     * Sets the user.
     *
     * @param user the new user
     */
    public void setUser(final User user) {
        this.user = user;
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

    @Override
    public int hashCode() {
        final var prime = 31;
        int result = super.objectHashCode();
        result = prime * result + ((systemUser == null) ? 0 : systemUser.hashCode());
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
        return super.objectEquals(obj, UpdateReport.class) && checkObjectEquals(obj);
    }

    private boolean checkSystemUser(Object obj) {
        final UpdateReport other = UpdateReport.class.cast(obj);
        if (systemUser == null) {
            if (other.systemUser != null) {
                return false;
            }
        } else if (!systemUser.equals(other.systemUser)) {
            return false;
        }
        return true;
    }

    private boolean checkUser(Object obj) {
        final UpdateReport other = UpdateReport.class.cast(obj);
        if (user == null) {
            if (other.user != null) {
                return false;
            }
        } else if (!user.equals(other.user)) {
            return false;
        }
        return true;
    }

    private boolean checkObjectEquals(Object obj) {
        final UpdateReport other = UpdateReport.class.cast(obj);
        return checkSystemUser(other) && checkUser(other);

    }
}
