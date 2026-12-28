package com.kpit.limas.dao.entity;

import jakarta.persistence.Column;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.Version;
import java.util.Date;
import java.util.Objects;

/**
 * The Class LicenseConfigDao.
 */
@MappedSuperclass
public class LicenseConfigDao {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The version id. */
    @Version
    private long versionId;

    /** The expiration date. */
    private Date expirationDate;

    /** The maintenance date. */
    private Date maintenanceDate;
    
    /** The enabled. */
    private boolean enabled;

    /** The created date. */
    private Date createdDate;

    /** The modified date. */
    private Date modifiedDate;

    /** The number of licenses. */
    private int numberOfLicenses;

    /** The number of occupied licenses. */
    private int numberOfOccupiedLicenses;

    /**
     * Used only for the creation of customer licenses. Do not use this to set
     * ID!!!!
     */
    public void resetId() {
        this.id = 0;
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
     * Gets the version id.
     *
     * @return the version id
     */
    public long getVersionId() {
        return versionId;
    }

    /**
     * Checks if is enabled.
     *
     * @return true, if is enabled
     */
    public boolean isEnabled() {
        return enabled;
    }

    /**
     * Sets the enabled.
     *
     * @param enabled the new enabled
     */
    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    /**
     * Gets the expiration date.
     *
     * @return the expiration date
     */
    public Date getExpirationDate() {
        return new Date(expirationDate.getTime());
    }

    /**
     * Sets the expiration date.
     *
     * @param expirationDate the new expiration date
     */
    public void setExpirationDate(Date expirationDate) {
        this.expirationDate = new Date(expirationDate.getTime());
    }

    /**
     * Gets the maintenance date.
     *
     * @return the maintenance date
     */
    public Date getMaintenanceDate() {
        return new Date(maintenanceDate.getTime());
    }

    /**
     * Sets the maintenance date.
     *
     * @param maintenanceDate the new maintenance date
     */
    public void setMaintenanceDate(Date maintenanceDate) {
        this.maintenanceDate = new Date(maintenanceDate.getTime());
    }

    /**
     * Gets the created date.
     *
     * @return the created date
     */
    public Date getCreatedDate() {
        return new Date(createdDate.getTime());
    }

    /**
     * Sets the created date.
     *
     * @param createdDate the new created date
     */
    public void setCreatedDate(Date createdDate) {
        this.createdDate = new Date(createdDate.getTime());
    }

    /**
     * Gets the modified date.
     *
     * @return the modified date
     */
    public Date getModifiedDate() {
        return new Date(modifiedDate.getTime());
    }

    /**
     * Sets the modified date.
     *
     * @param modifiedDate the new modified date
     */
    public void setModifiedDate(Date modifiedDate) {
        this.modifiedDate = new Date(modifiedDate.getTime());
    }

    /**
     * Gets the number of licenses.
     *
     * @return the number of licenses
     */
    public int getNumberOfLicenses() {
        return numberOfLicenses;
    }

    /**
     * Sets the number of licenses.
     *
     * @param numberOfLicenses the new number of licenses
     */
    public void setNumberOfLicenses(int numberOfLicenses) {
        this.numberOfLicenses = numberOfLicenses;
    }

    /**
     * Gets the number of occupied licenses.
     *
     * @return the number of occupied licenses
     */
    public int getNumberOfOccupiedLicenses() {
        return numberOfOccupiedLicenses;
    }

    /**
     * Sets the number of occupied licenses.
     *
     * @param numberOfOccupiedLicenses the new number of occupied licenses
     */
    public void setNumberOfOccupiedLicenses(int numberOfOccupiedLicenses) {
        this.numberOfOccupiedLicenses = numberOfOccupiedLicenses;
    }

    /**
     * Object hash code.
     *
     * @return the int
     */
    public int objectHashCode() {
        return Objects.hash(createdDate, expirationDate, id, maintenanceDate, modifiedDate, numberOfLicenses,
                numberOfOccupiedLicenses);
    }

    /**
     * Object equals.
     *
     * @param obj the obj
     * @return true, if successful
     */
    public boolean objectEquals(Object obj) {
        final LicenseConfigDao other = (LicenseConfigDao) obj;
        if (enabled != other.enabled) {
            return false;
        }
        if (expirationDate == null) {
            if (other.expirationDate != null) {
                return false;
            }
        } else if (!expirationDate.equals(other.expirationDate)) {
            return false;
        }
        if (id != other.id) {
            return false;
        }
        if (numberOfLicenses != other.numberOfLicenses) {
            return false;
        }
        if (numberOfOccupiedLicenses != other.numberOfOccupiedLicenses) {
            return false;
        }
        return versionId == other.versionId && checkObjectEquals(other);
    }

    /**
     * Check object equals.
     *
     * @param other the other
     * @return true, if successful
     */
    private boolean checkObjectEquals(LicenseConfigDao other) {
        if (createdDate == null) {
            if (other.createdDate != null) {
                return false;
            }
        } else if (!createdDate.equals(other.createdDate)) {
            return false;
        }
        return checkDateEquals(other);
    }

    /**
     * Check date equals.
     *
     * @param other the other
     * @return true, if successful
     */
    private boolean checkDateEquals(LicenseConfigDao other) {
        if (maintenanceDate == null) {
            if (other.maintenanceDate != null) {
                return false;
            }
        } else if (!maintenanceDate.equals(other.maintenanceDate)) {
            return false;
        }
        if (modifiedDate == null) {
            if (other.modifiedDate != null) {
                return false;
            }
        } else if (!modifiedDate.equals(other.modifiedDate)) {
            return false;
        }
        return true;
    }
}
