package com.kpit.limas.dao.entity;

/**
* The Class GdprConfigDto.
*/
public class GdprConfigDto {

    /** The id. */
    private long id;

    /** The is gdpr compliance required. */
    private boolean isGdprComplianceRequired;

    /** The gdpr license. */
    private String gdprLicense;

    /**
     * Instantiates a new gdpr config.
     */
    public GdprConfigDto() {
    }

    /**
     * Instantiates a new gdpr config.
     *
     * @param isGdprComplianceRequired the is gdpr compliance required
     */
    public GdprConfigDto(final boolean isGdprComplianceRequired) {
        super();
        this.isGdprComplianceRequired = isGdprComplianceRequired;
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
     * Sets the id.
     *
     * @param id the new id
     */
    public void setId(final long id) {
        this.id = id;
    }

    /**
     * Checks if is gdpr compliance required.
     *
     * @return true, if is gdpr compliance required
     */
    public boolean isGdprComplianceRequired() {
        return isGdprComplianceRequired;
    }

    /**
     * Sets the gdpr compliance required.
 *
     * @param isGdprComplianceRequired the new gdpr compliance required
     */
    public void setGdprComplianceRequired(final boolean isGdprComplianceRequired) {
        this.isGdprComplianceRequired = isGdprComplianceRequired;
    }

    /**
     * Gets the gdpr license.
     *
     * @return the gdpr license
     */
    public String getGdprLicense() {
        return gdprLicense;
    }

    /**
     * Sets the gdpr license.
     *
     * @param gdprLicense the new gdpr license
     */
    public void setGdprLicense(String gdprLicense) {
        this.gdprLicense = gdprLicense;
    }

}
