package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface ICustomerRepository.
 */
public interface IcustomerRepository extends JpaRepository<Customer, Long> {

    /**
     * Find by name.
     *
     * @param name the name
     * @return the customer
     */
    public Customer findByName(String name);
}
