package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.config.entity.EmailConfig;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface IEmailConfigRepository.
 */
public interface IemailConfigRepository extends JpaRepository<EmailConfig, Long> {

}
