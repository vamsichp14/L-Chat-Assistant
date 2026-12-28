package com.kpit.limas.service.api;

import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.service.exception.LimasException;

/**
 * The Interface ICustomerService.
 */
public interface IcustomerService extends IgenericService<Customer, Long> {

    /**
     * Update server license.
     *
     * @param config the config
     * @throws LimasException the limas exception
     */
    void updateServerLicense(final CustomerConfig config) throws LimasException;

    /**
     * Find by name.
     *
     * @param name the name
     * @return the customer
     */
    public Customer findByName(String name);
}
