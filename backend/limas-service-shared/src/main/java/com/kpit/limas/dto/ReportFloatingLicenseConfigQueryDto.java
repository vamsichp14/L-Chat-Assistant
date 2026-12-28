package com.kpit.limas.dto;

/**
 * The Class ReportFloatingLicenseConfigQueryDTO.
 */
public class ReportFloatingLicenseConfigQueryDto extends ReportLicenseConfigQueryDto {

    /** The system user. */
    private String systemUser;

    /** The deleted by. */
    private String deletedBy;

    /** The number of occupied licenses. */
    private String numberOfOccupiedLicenses;

    /** The available for checkout. */
    private String availableForCheckout;

    /**
     * Gets the system user.
     *
     * @return the system user
     */
    public String getSystemUser() {
        return systemUser;
    }

    /**
     * Sets the system user.
     *
     * @param systemUser the new system user
     */
    public void setSystemUser(final String systemUser) {
        this.systemUser = systemUser;
    }

    /**
     * Gets the deleted by.
     *
     * @return the deleted by
     */
    public String getDeletedBy() {
        return deletedBy;
    }

    /**
     * Sets the deleted by.
     *
     * @param deletedBy the new deleted by
     */
    public void setDeletedBy(final String deletedBy) {
        this.deletedBy = deletedBy;
    }

    /**
     * Gets the number of occupied licenses.
     *
     * @return the number of occupied licenses
     */
    public String getNumberOfOccupiedLicenses() {
        return numberOfOccupiedLicenses;
    }

    /**
     * Sets the number of occupied licenses.
     *
     * @param numberOfOccupiedLicenses the new number of occupied licenses
     */
    public void setNumberOfOccupiedLicenses(final String numberOfOccupiedLicenses) {
        this.numberOfOccupiedLicenses = numberOfOccupiedLicenses;
    }

    /**
     * Gets the available for checkout.
     *
     * @return the available for checkout
     */
    public String getAvailableForCheckout() {
        return availableForCheckout;
    }

    /**
     * Sets the available for checkout.
     *
     * @param availableForCheckout the new available for checkout
     */
    public void setAvailableForCheckout(final String availableForCheckout) {
        this.availableForCheckout = availableForCheckout;
    }
}
