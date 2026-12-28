package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.service.dto.GroupDto;
import com.kpit.limas.service.exception.LimasException;
import java.util.Set;


/**
 * The Interface IGroupService.
 */
public interface IgroupService extends IgenericService<Group, Long> {

    /**
     * Find by name.
     *
     * @param name the name
     * @return the group
     */
    Group findByName(String name);

    /**
     * Gets the parent and child group list.
     *
     * @param groups the groups
     * @return the parent and child group list
     */
    Set<Group> getParentAndChildGroupList(Group groups);

    /**
     * Find by uuid.
     *
     * @param uuid the uuid
     * @return group the group
     */
    public Group findByUuid(String uuid);

    /**
     * Gets the group response entity.
     *
     * @param name the name
     * @return the group response entity
     * @throws LimasException the limas exception
     */
    GroupDto getOrCreateGroup(String name) throws LimasException;

}
