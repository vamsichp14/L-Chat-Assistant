package com.kpit.limas.service.limas1to2migrator;

import com.kpit.limas.dao.entity.SystemUser;
import java.util.HashSet;
import java.util.Set;

/**
 * The Class SystemUsersDto.
 *
 */
public class SystemUsersDto {

    private Set<SystemUser> systemUsers = new HashSet<>();

    public Set<SystemUser> getSystemUsers() {
        return new HashSet<>(systemUsers);
    }

    public SystemUsersDto(Set<SystemUser> systemUsers) {
        super();
        this.systemUsers = new HashSet<>(systemUsers);
    }

    public SystemUsersDto() {
        super();
    }
}
