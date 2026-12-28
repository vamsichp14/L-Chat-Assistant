package com.kpit.limas.dao.entity;

import java.util.Objects;

/**
 * License file request dto bean class.
 *
 */
public class LicenseFileRequestDto {

    private String clientCertificate;
    private String requestId;

    public LicenseFileRequestDto() {
        super();
    }

    /**
     * License file request dto bean constructor.
     *
     * @param clientCertificate the clientCertificate.
     * @param requestId the requestId.
     */
    public LicenseFileRequestDto(String clientCertificate, String requestId) {
        super();
        this.clientCertificate = clientCertificate;
        this.requestId = requestId;
    }

    public String getClientCertificate() {
        return clientCertificate;
    }
    
    public void setClientCertificate(String clientCertificate) {
        this.clientCertificate = clientCertificate;
    }
    
    public String getRequestId() {
        return requestId;
    }
    
    public void setRequestId(String requestId) {
        this.requestId = requestId;
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(clientCertificate, requestId);
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (obj == null) {
            return false;
        }
        if (getClass() != obj.getClass()) {
            return false;
        }
        LicenseFileRequestDto other = (LicenseFileRequestDto) obj;
        return Objects.equals(clientCertificate, other.clientCertificate) && Objects.equals(requestId, other.requestId);
    }

    @Override
    public String toString() {
        return "LicenseFileRequestDto [clientCertificate=" + clientCertificate + ", requestId="
                + requestId + "]";
    }

}
