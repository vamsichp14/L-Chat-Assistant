package com.kpit.limas.service.dto;

import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Lightweight ProductProfile projection for GET /limas/api/account-scope/profiles.
 *
 * <p>Does not contain Features, Feature Versions, Access Levels,
 * Profile Authorizations, Floating License Configurations, Groups,
 * System Users, License Pingback entities, or Hibernate proxies.
 */
@NoArgsConstructor
@Getter
@Setter
public class AccountProfileDto {

    /** The id. */
    private long id;

    /** The name. */
    private String name;

    /** The profile roles. */
    private List<AccountProfileRoleDto> profileRoles = new ArrayList<>();

    /**
     * Instantiates a new account profile dto.
     *
     * @param id           the profile id
     * @param name         the profile name
     * @param profileRoles the profile roles
     */
    public AccountProfileDto(final long id, final String name,
            final List<AccountProfileRoleDto> profileRoles) {
        this.id = id;
        this.name = name;
        if (profileRoles != null) {
            this.profileRoles = profileRoles;
        }
    }

    /**
     * Lightweight ProfileRole inside AccountProfileDto.
     */
    @NoArgsConstructor
    @Getter
    @Setter
    public static class AccountProfileRoleDto {

        /** The id. */
        private long id;

        /** The name. */
        private String name;

        /** The value. */
        private int value;

        /**
         * Instantiates a new account profile role dto.
         *
         * @param id    the role id
         * @param name  the role name
         * @param value the role value
         */
        public AccountProfileRoleDto(final long id, final String name, final int value) {
            this.id = id;
            this.name = name;
            this.value = value;
        }
    }
}