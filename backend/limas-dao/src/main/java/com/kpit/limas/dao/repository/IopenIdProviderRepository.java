package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.entity.OpenIdProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * The Interface IopenIdProviderRepository.
 */
@Repository
public interface IopenIdProviderRepository extends JpaRepository<OpenIdProvider, Integer> {
}