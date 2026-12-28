package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Version;

/**
 * The Class SecurityToken.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class SecurityToken {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The version time. */
    @Version
    private java.sql.Timestamp versionTime;

    /** The token. */
    //@JsonIgnore
    private String token;

    /** The user. */
    @OneToOne
    @JoinColumn(name = "USER_ID", foreignKey = @ForeignKey(name = "FK_ST_USER_ID"))
    private User user;

    /**
     * Instantiates a new security token.
     */
    public SecurityToken() {
    }

    /**
     * Instantiates a new security token.
     *
     * @param token the token
     */
    public SecurityToken(final String token) {
        super();
        this.token = token;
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
     * Gets the token.
     *
     * @return the token
     */
    public String getToken() {
        return token;
    }

    /**
     * Sets the token.
     *
     * @param token the new token
     */
    public void setToken(final String token) {
        this.token = token;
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

}
