package com.kpit.limas.dao.entity;

import java.util.HashSet;
import java.util.Set;


/**
 * The Class UserGroupUpdate.
 */
public class UserGroupUpdate {

    private Group group;

    private Set<User> users = new HashSet<>();

    public Group getGroup() {
        return group;
    }

    public void setGroup(Group group) {
        this.group = group;
    }

    public Set<User> getUsers() {
        return users;
    }

    public void setUsers(Set<User> users) {
        this.users = users;
    }
}
