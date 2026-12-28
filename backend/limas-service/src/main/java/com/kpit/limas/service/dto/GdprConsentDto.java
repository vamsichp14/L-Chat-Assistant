package com.kpit.limas.service.dto;

import com.kpit.limas.dao.entity.GdprConsentStatus;
import com.kpit.limas.dao.entity.User;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * GdprConsentDto will provide mechanism of GDPRConsent.
 *
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class GdprConsentDto {

    /** The id. */
    private long id;

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public java.sql.Timestamp getVersionTime() {
        return versionTime;
    }

    public void setVersionTime(java.sql.Timestamp versionTime) {
        this.versionTime = versionTime;
    }

    public GdprConsentStatus getStatus() {
        return status;
    }

    public void setStatus(GdprConsentStatus status) {
        this.status = status;
    }

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    /** The version time. */
    private java.sql.Timestamp versionTime;

    /** The status. */
    private GdprConsentStatus status;

    /** The comments. */
    private String comments;

    /** The user. */
    private User user;

}
