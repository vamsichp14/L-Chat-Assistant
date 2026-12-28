package com.kpit.limas.dto;

import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

/**
 * ProfileRoleDto model for DTO.
 *
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@ToString
@EqualsAndHashCode
public class ProfileRoleDto {

    /** The id. */
    private long id;

    /** The name will given. */
    private String name;

    /** The value. */
    private int value;

    /** The product profile id. */
    private long productProfileId;
}
