package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class GroupDto.
 *
 */
public class GroupDto {

    private Set<GroupDao> userGroups = new HashSet<>();

    public Set<GroupDao> getUserGroups() {
        return new HashSet<>(userGroups);
    }

    public GroupDto(Set<GroupDao> userGroups) {
        super();
        this.userGroups = new HashSet<>(userGroups);
    }

    public GroupDto() {
        super();
    }
}
