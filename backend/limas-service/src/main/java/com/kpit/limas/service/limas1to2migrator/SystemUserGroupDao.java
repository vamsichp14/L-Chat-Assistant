package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class SystemUserGroupDao.
 *
 */
public class SystemUserGroupDao {

    private String sysUserName;

    private Set<String> groupNames;

    public String getSysUserName() {
        return sysUserName;
    }

    public Set<String> getGroupNames() {
        return new HashSet<>(groupNames);
    }

    /**
     * SystemUserGroupDao method.
     *
     */
    public SystemUserGroupDao(String sysUserName, Set<String> groupNames) {
        super();
        this.sysUserName = sysUserName;
        this.groupNames = new HashSet<>(groupNames);
    }

    public SystemUserGroupDao() {
        super();
    }
}
