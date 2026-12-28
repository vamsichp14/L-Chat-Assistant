package com.kpit.limas.service.limas1to2migrator;

import java.util.HashSet;
import java.util.Set;

/**
 * The Class AuthLevelDto.
 *
 */
public class AuthLevelDto {

    private Set<AuthLevelDao> authLevelDaos = new HashSet<>();

    public Set<AuthLevelDao> getAuthLevelDaos() {
        return new HashSet<>(authLevelDaos);
    }

    public AuthLevelDto(Set<AuthLevelDao> authLevelDaos) {
        super();
        this.authLevelDaos = new HashSet<>(authLevelDaos);
    }

    public AuthLevelDto() {
        super();
    }
}
