package com.kpit.limas.service.limas1to2migrator;

import com.kpit.limas.dao.entity.LicenseRequest;
import java.util.HashSet;
import java.util.Set;

/**
 * The Class LicenseRequestDto.
 *
 */
public class LicenseRequestDto {

    private Set<LicenseRequest> licenseRequests = new HashSet<>();

    public Set<LicenseRequest> getLicenseRequests() {
        return new HashSet<>(licenseRequests);
    }

    public void setLicenseRequests(Set<LicenseRequest> licenseRequests) {
        this.licenseRequests = new HashSet<>(licenseRequests);
    }

    public LicenseRequestDto(Set<LicenseRequest> licenseRequests) {
        super();
        this.licenseRequests = new HashSet<>(licenseRequests);
    }

    public LicenseRequestDto() {
        super();
    }
}
