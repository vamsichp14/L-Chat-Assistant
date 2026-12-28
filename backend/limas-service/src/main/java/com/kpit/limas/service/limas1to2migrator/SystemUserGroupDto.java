package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class SystemUserGroupDto.
 *
 */
public class SystemUserGroupDto {

    private Set<SystemUserGroupDao> systemUserGroupDaos = new HashSet<>();

    public SystemUserGroupDto(Set<SystemUserGroupDao> systemUserGroupDaos) {
        super();
        this.systemUserGroupDaos = new HashSet<>(systemUserGroupDaos);
    }

    public Set<SystemUserGroupDao> getSystemUserGroupDaos() {
        return new HashSet<>(systemUserGroupDaos);
    }

    public SystemUserGroupDto() {
        super();
    }
}
