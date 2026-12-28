package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.Group;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface IGroupRepository.
 */
public interface IgroupRepository extends JpaRepository<Group, Long> {

    /**
     * Find by name.
     *
     * @param groupName the group name
     * @return the group
     */
    Group findByName(String groupName);
    
    /**
     * Find by uuid.
     *
     * @param uuid string uuid
     * @return the group
     */
    Group findByUuid(String uuid);

    /**
     * Find all groups with floating license configs eagerly fetched to avoid N+1 queries during serialization.
     *
     * @return all groups
     */
    @Override
    @EntityGraph(attributePaths = {"floatingLicenseConfigs"})
    List<Group> findAll();
}
