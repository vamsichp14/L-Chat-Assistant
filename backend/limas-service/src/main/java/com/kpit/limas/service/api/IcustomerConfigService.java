package com.kpit.limas.service.api;

import com.kpit.limas.dao.config.entity.CustomerConfig;
import com.kpit.limas.service.exception.LimasException;

/**
 * The Interface ICustomerConfigService.
 */
public interface IcustomerConfigService extends IgenericService<CustomerConfig, Long> {

    /**
     * Save licensed customer.
     *
     * @param config the config
     * @throws LimasException the limas exception
     */
    void saveLicensedCustomer(CustomerConfig config) throws LimasException;

    /**
     * Find by uuid.
     *
     * @param uuid the uuid
     * @return CustomerConfig
     */
    public CustomerConfig findByUuid(String uuid);

}
