package com.kpit.limas.dto;

/**
 * The Class FloatingLicenseRequestDto.
 */
public class FloatingLicenseRequestDto {

    /** The user id. */
    private long userId;
    
    /** The max check out time in hours. */
    private int maxCheckOutTimeInHours;
    
    /** The hardware id. */
    private String hardwareId;
    
    /** The profile name. */
    private String profileName;
    
    /** The is update. */
    private boolean isUpdate;

    /**
     * Instantiates a new floating license request dto.
     */
    public FloatingLicenseRequestDto() {
        super();
    }

    /**
     * Instantiates a new floating license request dto.
     *
     * @param userId the user id
     * @param maxCheckOutTimeInHours the max check out time in hours
     * @param hardwareId the hardware id
     * @param profileName the profile name
     */
    public FloatingLicenseRequestDto(final long userId, final int maxCheckOutTimeInHours, final String hardwareId,
            final String profileName) {
        super();
        this.userId = userId;
        this.setMaxCheckOutTimeInHours(maxCheckOutTimeInHours);
        this.hardwareId = hardwareId;
        this.profileName = profileName;
    }

    /**
     * Gets the user id.
     *
     * @return the user id
     */
    public long getUserId() {
        return userId;
    }

    /**
     * Sets the user id.
     *
     * @param userId the new user id
     */
    public void setUserId(final long userId) {
        this.userId = userId;
    }

    /**
     * Gets the max check out time in hours.
     *
     * @return the max check out time in hours
     */
    public int getMaxCheckOutTimeInHours() {
        return maxCheckOutTimeInHours;
    }

    /**
     * Sets the max check out time in hours.
     *
     * @param maxCheckOutTimeInHours the new max check out time in hours
     */
    public final void setMaxCheckOutTimeInHours(int maxCheckOutTimeInHours) {
        this.maxCheckOutTimeInHours = maxCheckOutTimeInHours;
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
     * Gets the profile name.
     *
     * @return the profile name
     */
    public String getProfileName() {
        return profileName;
    }

    /**
     * Sets the profile name.
     *
     * @param profileName the new profile name
     */
    public void setProfileName(final String profileName) {
        this.profileName = profileName;
    }

    /**
     * Checks if is update.
     *
     * @return true, if is update
     */
    public boolean isUpdate() {
        return isUpdate;
    }

    /**
     * Sets the update.
     *
     * @param isUpdate the new update
     */
    public void setUpdate(final boolean isUpdate) {
        this.isUpdate = isUpdate;
    }

}
