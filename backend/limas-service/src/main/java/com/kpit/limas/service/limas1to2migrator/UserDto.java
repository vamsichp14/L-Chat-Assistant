package com.kpit.limas.service.limas1to2migrator;

import com.kpit.limas.dao.entity.User;
import java.util.HashSet;
import java.util.Set;

/**
 * The Class UserDto.
 *
 */
public class UserDto {

    private Set<User> users = new HashSet<>();

    public Set<User> getUsers() {
        return new HashSet<>(users);
    }

    public void setUsers(Set<User> users) {
        this.users = new HashSet<>(users);
    }

    public UserDto(Set<User> users) {
        super();
        this.users = new HashSet<>(users);
    }

    public UserDto() {
        super();
    }
}
