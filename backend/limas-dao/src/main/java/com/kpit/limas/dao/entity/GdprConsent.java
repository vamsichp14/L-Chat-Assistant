package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;

/**
 * The Class GdprConsent.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class GdprConsent {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The version time. */
    private java.sql.Timestamp versionTime;

    /** The status. */
    @Enumerated(EnumType.ORDINAL)
    private GdprConsentStatus status;

    /** The comments. */
    private String comments;

    /** The user. */
    @OneToOne(orphanRemoval = true)
    @JoinColumn(name = "USER_ID", foreignKey = @ForeignKey(name = "FK_GDPR_USER_ID"))
    private User user;

    /**
     * Instantiates a new gdpr consent.
     */
    public GdprConsent() {
    }

    /**
     * Instantiates a new gdpr consent.
     *
     * @param status the status
     */
    public GdprConsent(final GdprConsentStatus status) {
        super();
        this.status = status;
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
     * Sets the id.
     *
     * @param id the new id
     */
    public void setId(final long id) {
        this.id = id;
    }

    /**
     * Gets the version time.
     *
     * @return the version time
     */
    public java.sql.Timestamp getVersionTime() {
        return versionTime;
    }

    /**
     * Sets the version time.
     *
     * @param versionTime the new version time
     */
    public void setVersionTime(final java.sql.Timestamp versionTime) {
        this.versionTime = versionTime;
    }

    /**
     * Gets the status.
     *
     * @return the status
     */
    public GdprConsentStatus getStatus() {
        return status;
    }

    /**
     * Sets the status.
     *
     * @param status the new status
     */
    public void setStatus(final GdprConsentStatus status) {
        this.status = status;
    }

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
     * Gets the comments.
     *
     * @return the comments
     */
    public String getComments() {
        return comments;
    }

    /**
     * Sets the comments.
     *
     * @param comments the new comments
     */
    public void setComments(final String comments) {
        this.comments = comments;
    }


}
