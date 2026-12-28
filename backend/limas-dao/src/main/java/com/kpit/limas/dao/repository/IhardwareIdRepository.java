package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.User;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


/**
 * The Interface IHardwareIdRepository.
 */
public interface IhardwareIdRepository extends JpaRepository<HardwareId, Long> {
    
    /**
     * Gets the collection of all hardwareIds for the given hardware id.
     *
     * @param hardwareIdString - {@link HardwareId}
     * @return set of Hardwareids
     */

    @Query("Select hd from HardwareId hd where hd.id IN (select Min(id) FROM HardwareId hd "
            + "group by hardwareIdString having count(hardwareIdString)>=1 AND hd.hardwareIdString LIKE %:hardwareIdString%)")
    Set<HardwareId> searchHardwareIdStringByContains(final @Param("hardwareIdString") String hardwareIdString);

    /**
     * Find by hardware id string.
     *
     * @param hardwareIdString the hardware id string
     * @return the sets the
     */
    Set<HardwareId> findByHardwareIdString(final String hardwareIdString);
    
    HardwareId findByHardwareIdStringAndUser(String var1, User var2);

}
