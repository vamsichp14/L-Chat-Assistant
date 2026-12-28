package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.SecurityToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * The Interface ISecurityTokenRepository.
 */
@Repository
public interface IsecurityTokenRepository extends JpaRepository<SecurityToken, Long> {

}
