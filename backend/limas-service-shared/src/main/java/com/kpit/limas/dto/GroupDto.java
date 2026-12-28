package com.kpit.limas.dto;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * The Class GroupDto.
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class GroupDto {

    /** The id. */
    private long id;

    /** The group name. */
    private String groupName;

    /** The comment. */
    private String comment;

    /** The parent group dto. */
    private GroupDto parentGroupDto;

    /** The child groups dto. */
    private List<GroupDto> childGroupsDto;

    /** The users dto. */
    private List<UserDto> usersDto;

    /** The system users dto. */
    private List<SystemUserDto> systemUsersDto;

    /** The enabled. */
    private boolean enabled;
}