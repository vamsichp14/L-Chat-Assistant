package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class ProfileSysUserMapDto.
 *
 */
public class ProfileSysUserMapDto {

    private Set<ProfileSysUserMapDao> profileSysUserMapDaos = new HashSet<>();

    public Set<ProfileSysUserMapDao> getProfileSysUserMapDaos() {
        return new HashSet<>(profileSysUserMapDaos);
    }

    public ProfileSysUserMapDto(Set<ProfileSysUserMapDao> profileSysUserMapDaos) {
        super();
        this.profileSysUserMapDaos = new HashSet<>(profileSysUserMapDaos);
    }

    public ProfileSysUserMapDto() {
        super();
    }

}
