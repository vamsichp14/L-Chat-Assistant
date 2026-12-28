package com.kpit.limas.dao.entity;

import jakarta.persistence.Column;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import java.util.Date;

/**
 * The Class FloatingLicenseDao.
 */
//@EqualsAndHashCode
@MappedSuperclass
public class FloatingLicenseDao {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The hardware id. */
    private String hardwareId;
    
    /** The user id. */
    private long userId;
    
    /** The created on. */
    private Date createdOn; // to the hour and minute

    /** The expiring on. */
    private Date expiringOn; // to the hour and minute

    /** The enabled. */
    private boolean enabled = true;

    public long getId() {
        return id;
    }

    public String getHardwareId() {
        return hardwareId;
    }

    public void setHardwareId(String hardwareId) {
        this.hardwareId = hardwareId;
    }

    public long getUserId() {
        return userId;
    }

    public void setUserId(long userId) {
        this.userId = userId;
    }

    public Date getCreatedOn() {
        return new Date(createdOn.getTime());
    }

    public void setCreatedOn(Date createdOn) {
        this.createdOn = new Date(createdOn.getTime());
    }

    public Date getExpiringOn() {
        return new Date(expiringOn.getTime());
    }

    public void setExpiringOn(Date expiringOn) {
        this.expiringOn = new Date(expiringOn.getTime());
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }
}
