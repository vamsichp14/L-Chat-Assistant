package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class UserLicenseDto.
 *
 */
public class UserLicenseDto {

    private Set<UserLicenseDao> userLicenseDaos = new HashSet<>();

    public Set<UserLicenseDao> getUserLicenseDaos() {
        return new HashSet<>(userLicenseDaos);
    }

    public UserLicenseDto(Set<UserLicenseDao> userLicenseDaos) {
        super();
        this.userLicenseDaos = new HashSet<>(userLicenseDaos);
    }

    public UserLicenseDto() {
        super();
    }
}
