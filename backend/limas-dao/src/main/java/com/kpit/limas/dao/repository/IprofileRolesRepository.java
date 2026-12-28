package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.ProfileRole;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface IProfileRolesRepository.
 */
public interface IprofileRolesRepository extends JpaRepository<ProfileRole, Long> {

    ProfileRole findByName(String name);

    ProfileRole findByNameAndProductProfileId(String var1, long var2);
}
