package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.SystemUser;
import java.util.Set;

/**
 * The Class ReportStandardLicenseDTO.
 */
public class ReportStandardLicenseDto extends LicenseReportDto {

    /** The system user. */
    private SystemUser systemUser;
    
    /** The email. */
    private String email;
    
    /** The hardware id. */
    private Set<HardwareId> hardwareId;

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
     * Gets the hardware id.
     *
     * @return the hardware id
     */
    public Set<HardwareId> getHardwareId() {
        return hardwareId;
    }
    
    /**
     * Sets the hardware id.
     *
     * @param hardwareId the new hardware id
     */
    public void setHardwareId(final Set<HardwareId> hardwareId) {
        this.hardwareId = hardwareId;
    }
}
