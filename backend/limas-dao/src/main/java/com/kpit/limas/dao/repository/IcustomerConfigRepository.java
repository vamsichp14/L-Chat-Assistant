package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.Group;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * The Interface ICustomerConfigRepository.
 */
@Repository
public interface IcustomerConfigRepository extends JpaRepository<CustomerConfig, Long> {

    /**
     * Find by user group.
     *
     * @param userGroup the user group
     * @return the customer config
     */
    CustomerConfig findByUserGroupsIn(final Set<Group> userGroup);

    /**
     * Find by system user id.
     *
     * @param systemUserId the system user id
     * @return the customer config
     */
    CustomerConfig findBySystemUserId(long systemUserId);
    
    /**
     * Find by uuid.
     *
     * @param uuid uuid.
     * @return CustomerConfig
     */
    CustomerConfig findByUuid(String uuid);
}
