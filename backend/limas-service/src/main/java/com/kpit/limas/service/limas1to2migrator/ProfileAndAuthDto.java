package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class ProfileAndAuthDto.
 *
 */
public class ProfileAndAuthDto {

    private Set<ProfileAndAuthDao> profileAndAutherization = new HashSet<>();

    public Set<ProfileAndAuthDao> getProfileAndAutherization() {
        return new HashSet<>(profileAndAutherization);
    }

    public ProfileAndAuthDto(Set<ProfileAndAuthDao> profileAndAutherization) {
        super();
        this.profileAndAutherization = new HashSet<>(profileAndAutherization);
    }

    public ProfileAndAuthDto() {
        super();
    }
}
