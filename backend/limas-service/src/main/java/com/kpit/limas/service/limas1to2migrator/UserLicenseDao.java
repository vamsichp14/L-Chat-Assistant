package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class UserLicenseDao.
 *
 */
public class UserLicenseDao {

    private String email;

    private Set<LicenseDao> licenseDaos = new HashSet<>();

    public String getEmail() {
        return email;
    }

    public Set<LicenseDao> getLicenseDaos() {
        return new HashSet<>(licenseDaos);
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public UserLicenseDao() {
        super();
    }

    /**
     * UserLicenseDao method.
     *
     */
    public UserLicenseDao(String email, Set<LicenseDao> licenseDaos) {
        super();
        this.email = email;
        this.licenseDaos = new HashSet<>(licenseDaos);
    }
}
