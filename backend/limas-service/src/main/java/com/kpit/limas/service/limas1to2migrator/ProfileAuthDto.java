package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class ProfileAuthDto.
 *
 */
public class ProfileAuthDto {

    private String defaultRole;

    private Set<ProfileAuthDao> profileAuthDaos = new HashSet<>();

    public Set<ProfileAuthDao> getProfileAuthDaos() {
        return new HashSet<>(profileAuthDaos);
    }

    public String getDefaultRole() {
        return defaultRole;
    }

    /**
     * ProfileAuthDto method.
     *
     */
    public ProfileAuthDto(Set<ProfileAuthDao> profileAuthDaos, String defaultRole) {
        super();
        this.profileAuthDaos = new HashSet<>(profileAuthDaos);
        this.defaultRole = defaultRole;
    }

    public ProfileAuthDto() {
        super();
    }
}
