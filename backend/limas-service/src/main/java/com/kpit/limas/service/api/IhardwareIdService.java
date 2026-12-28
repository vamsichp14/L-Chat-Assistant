package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.HardwareId;
import java.util.Set;


/**
 * The Interface IHardwareIdService.
 */
public interface IhardwareIdService extends IgenericService<HardwareId, Long> {

    /**
     * Find search hardware ids list.
     *
     * @param searchHardwareIdString the search hardware id string
     * @return the sets the
     */
    Set<HardwareId> findSearchHardwareIdsList(final String searchHardwareIdString);

}
