package com.kpit.limas.dto;

/**
 * The Class FLProlongationDto.
 */
public class FlProlongationDto {

    /** The user id. */
    private long userId;

    /** The prolongin hours. */
    private int prolonginHours;

    /** The hardware id. */
    private String hardwareId;

    /** The floating license id. */
    private long floatingLicenseId;

    /**
     * Instantiates a new FL prolongation dto.
     */
    public FlProlongationDto() {
    }

    /**
     * Instantiates a new FL prolongation dto.
     *
     * @param userId            the user id
     * @param prolonginHours    the prolongin hours
     * @param hardwareId        the hardware id
     * @param floatingLicenseId the floating license id
     */
    public FlProlongationDto(final long userId, final int prolonginHours, final String hardwareId,
            final long floatingLicenseId) {
        this.userId = userId;
        this.prolonginHours = prolonginHours;
        this.hardwareId = hardwareId;
        this.setFloatingLicenseId(floatingLicenseId);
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
    public void setUserId(long userId) {
        this.userId = userId;
    }

    /**
     * Gets the prolongin hours.
     *
     * @return the prolongin hours
     */
    public int getProlonginHours() {
        return prolonginHours;
    }

    /**
     * Sets the prolongin hours.
     *
     * @param prolonginHours the new prolongin hours
     */
    public void setProlonginHours(int prolonginHours) {
        this.prolonginHours = prolonginHours;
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
    public void setHardwareId(String hardwareId) {
        this.hardwareId = hardwareId;
    }

    /**
     * Gets the floating license id.
     *
     * @return the floating license id
     */
    public long getFloatingLicenseId() {
        return floatingLicenseId;
    }

    /**
     * Sets the floating license id.
     *
     * @param floatingLicenseId the new floating license id
     */
    public final void setFloatingLicenseId(long floatingLicenseId) {
        this.floatingLicenseId = floatingLicenseId;
    }

}
