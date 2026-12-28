package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.Date;


/**
 * The Class PasswordResetToken.
 */
@Entity
@Table(name = "password_reset_token")
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class PasswordResetToken {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The token string. */
    private String tokenString;

    /** The email. */
    @Column(unique = true)
    private String email;

    /** The created date. */
    private Date createdDate;

    /**
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }

    /**
     * Gets the token string.
     *
     * @return the token string
     */
    public String getTokenString() {
        return tokenString;
    }

    /**
     * Sets the token string.
     *
     * @param tokenString the new token string
     */
    public void setTokenString(final String tokenString) {
        this.tokenString = tokenString;
    }

    /**
     * Gets the email.
     *
     * @return the email
     */
    public String getEmail() {
        return email;
    }

    /**
     * Sets the email.
     *
     * @param email the new email
     */
    public void setEmail(final String email) {
        this.email = email;
    }

    /**
     * Gets the created date.
     *
     * @return the created date
     */
    public Date getCreatedDate() {
        return createdDate;
    }

    /**
     * Sets the created date.
     *
     * @param createdDate the new created date
     */
    public void setCreatedDate(final Date createdDate) {
        this.createdDate = createdDate;
    }


}
