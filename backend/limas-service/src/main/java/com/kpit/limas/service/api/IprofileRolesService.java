package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.ProfileRole;

/**
 * The Interface IProfileRolesService.
 */
public interface IprofileRolesService extends IgenericService<ProfileRole, Long> {

    ProfileRole findByName(String var1);

    ProfileRole findByNameAndProductProfileId(String var1, long var2);
}
