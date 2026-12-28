package com.kpit.limas.dto;

/**
 * The Class DeltaUpdateDto.
 */
public class DeltaUpdateDto extends FeatureUpdatesDto {

    /** The email. */
    private String email;
    
    /** The hardware id. */
    private String hardwareId;
    
    /** The old feature version. */
    private String oldFeatureVersion;
    
    /** The new feature version. */
    private String newFeatureVersion;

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
    public String getHardwareId() {
        return hardwareId;
    }

    /**
     * Sets the hardware id.
     *
     * @param hardwareId the new hardware id
     */
    public void setHardwareId(final String hardwareId) {
        this.hardwareId = hardwareId;
    }

    /**
     * Gets the old feature version.
     *
     * @return the old feature version
     */
    public String getOldFeatureVersion() {
        return oldFeatureVersion;
    }

    /**
     * Sets the old feature version.
     *
     * @param oldFeatureVersion the new old feature version
     */
    public void setOldFeatureVersion(final String oldFeatureVersion) {
        this.oldFeatureVersion = oldFeatureVersion;
    }

    /**
     * Gets the new feature version.
     *
     * @return the new feature version
     */
    public String getNewFeatureVersion() {
        return newFeatureVersion;
    }

    /**
     * Sets the new feature version.
     *
     * @param newFeatureVersion the new new feature version
     */
    public void setNewFeatureVersion(final String newFeatureVersion) {
        this.newFeatureVersion = newFeatureVersion;
    }
}
