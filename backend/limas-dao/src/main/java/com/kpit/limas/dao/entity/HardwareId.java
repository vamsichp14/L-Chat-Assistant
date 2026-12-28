package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.Set;

/**
 * The Class HardwareId.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@Table(uniqueConstraints = @UniqueConstraint(columnNames = { "hardwareIdString", "USER_ID" }))
public class HardwareId {


    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The hardware id string. */
    private String hardwareIdString;

    /** The details. */
    private String details;

    /** The user. */
    @ManyToOne(optional = false)
    @JoinColumn(name = "USER_ID", referencedColumnName = "ID")
    @JsonIgnore
    private User user;

    /** The licenses. */
    @OneToMany(fetch = FetchType.LAZY, orphanRemoval = true, mappedBy = "hardwareId")
    @JsonIgnore
    private Set<License> licenses;

    /**
     * Instantiates a new hardware id.
     *
     * @param hardwareIdString the hardware id string
     * @param details the details
     * @param user the user
     * @param licenses the licenses
     */
    public HardwareId(final String hardwareIdString, final String details, final User user,
            final Set<License> licenses) {
        super();
        this.hardwareIdString = hardwareIdString;
        this.details = details;
        this.user = user;
        this.licenses = licenses;
    }

    /**
     * Instantiates a new hardware id.
     */
    public HardwareId() {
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
     * Gets the hardware id.
     *
     * @return the hardware id
     */
    public String getHardwareId() {
        return hardwareIdString;
    }

    /**
     * Sets the hardware id.
     *
     * @param hadwareId the new hardware id
     */
    public void setHardwareId(String hadwareId) {
        this.hardwareIdString = hadwareId;
    }

    /**
     * Gets the details.
     *
     * @return the details
     */
    public String getDetails() {
        return details;
    }

    /**
     * Sets the details.
     *
     * @param details the new details
     */
    public void setDetails(String details) {
        this.details = details;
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
    public void setUser(User user) {
        this.user = user;
    }

    /**
     * Gets the licenses.
     *
     * @return the licenses
     */
    public Set<License> getLicenses() {
        return licenses;
    }

    /**
     * Sets the licenses.
     *
     * @param licenses the new licenses
     */
    public void setLicenses(Set<License> licenses) {
        this.licenses = licenses;
    }
    /**
     * Hash code.
     *
     * @return the int
     */
    
    @Override
    public int hashCode() {
        final var prime = 31;
        final var result = 1;
        return  prime * result + ((hardwareIdString == null) ? 0 : hardwareIdString.hashCode());
    }

    /**
     * Equals.
     *
     * @param obj the obj
     * @return true, if successful
     */

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (obj == null) {
            return false;
        }
        if (getClass() != obj.getClass()) {
            return false;
        }
        final HardwareId other = (HardwareId) obj;
        if (hardwareIdString == null) {
            if (other.hardwareIdString != null) {
                return false;
            }
        } else if (!hardwareIdString.equals(other.hardwareIdString)) {
            return false;
        }
        return id == other.id;
    }

}
