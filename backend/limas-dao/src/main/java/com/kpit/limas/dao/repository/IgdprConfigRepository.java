package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.config.entity.GdprConfig;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface IGdprConfigRepository.
 */
public interface IgdprConfigRepository extends JpaRepository<GdprConfig, Long> {

}
