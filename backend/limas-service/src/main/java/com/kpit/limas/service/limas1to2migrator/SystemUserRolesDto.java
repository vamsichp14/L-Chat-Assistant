package com.kpit.limas.service.limas1to2migrator;

import com.kpit.limas.dao.entity.SystemUserRole;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/**
 * The Class SystemUserRolesDto.
 *
 */
public class SystemUserRolesDto {

    private List<SystemUserRole> systemUserRoles = new ArrayList<>();

    public List<SystemUserRole> getSystemUserRoles() {
        return new ArrayList<>(systemUserRoles);
    }

    /**
     * SystemUserRolesDto method.
     *
     */
    public SystemUserRolesDto(Collection<SystemUserRole> systemUserRoles) {
        super();
        this.systemUserRoles = new ArrayList<>(systemUserRoles);
    }

    public SystemUserRolesDto() {
        super();
    }
}
