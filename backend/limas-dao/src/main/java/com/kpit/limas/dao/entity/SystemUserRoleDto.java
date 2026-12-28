package com.kpit.limas.dao.entity;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * The Class SystemUserRoleDto.
 */

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class SystemUserRoleDto {

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    private long id;

    /** The name. */
    private String name;
}
