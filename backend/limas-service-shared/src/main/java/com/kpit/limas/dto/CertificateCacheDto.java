package com.kpit.limas.dto;

import java.util.Arrays;
import java.util.Date;

/**
 * The Class CertificateCacheDto.
 */
public class CertificateCacheDto {

    /** The date. */
    private Date date;

    /** The ca certificate object. */
    private Object[] caCertificateObject;

    /**
     * Instantiates a new certificate cache dto.
     *
     * @param date the date
     * @param caCertificateObject the ca certificate object
     */
    public CertificateCacheDto(Date date, Object... caCertificateObject) {
        this.date = (date != null) ? new Date(date.getTime()) : null;
        this.caCertificateObject = (caCertificateObject != null) ? Arrays.copyOf(caCertificateObject, caCertificateObject.length) : null;
    }

    /**
     * Gets the date.
     *
     * @return the date
     */
    public Date getDate() {
        return new Date(date.getTime());
    }

    /**
     * Sets the date.
     *
     * @param date the new date
     */
    public void setDate(Date date) {
        this.date = new Date(date.getTime());
    }

    /**
     * Gets the ca certificate object.
     *
     * @return the ca certificate object
     */
    public Object[] getCaCertificateObject() {
        return Arrays.copyOf(caCertificateObject, caCertificateObject.length);
    }

    /**
     * Sets the ca certificate object.
     *
     * @param caCertificateObject the new ca certificate object
     */
    public void setCaCertificateObject(Object... caCertificateObject) {
        if (caCertificateObject == null) {
            this.caCertificateObject = null;
        } else {
            this.caCertificateObject = Arrays.copyOf(caCertificateObject, caCertificateObject.length);
        }
    }

}
