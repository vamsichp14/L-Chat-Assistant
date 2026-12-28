package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.SystemUser;
import java.util.Set;


/**
 * The Class ReportFloatingLicenseConfigDTO.
 */
public class ReportFloatingLicenseConfigDto extends LicenseReportDto {

    /** The system user. */
    private Set<SystemUser> systemUser;

    /** The available for checkout. */
    private boolean availableForCheckout;

    /**
     * Gets the system user.
     *
     * @return the system user
     */
    public Set<SystemUser> getSystemUser() {
        return systemUser;
    }

    /**
     * Sets the system user.
     *
     * @param systemUser the new system user
     */
    public void setSystemUser(final Set<SystemUser> systemUser) {
        this.systemUser = systemUser;
    }

    /**
     * Checks if is available for checkout.
     *
     * @return true, if is available for checkout
     */
    public boolean isAvailableForCheckout() {
        return availableForCheckout;
    }

    /**
     * Sets the available for checkout.
     *
     * @param availableForCheckout the new available for checkout
     */
    public void setAvailableForCheckout(final boolean availableForCheckout) {
        this.availableForCheckout = availableForCheckout;
    }
}
