package com.kpit.limas.dao.repository;

import com.kpit.limas.dao.config.entity.KeyPair;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * The Interface IKeyPairRepository.
 */
public interface IkeyPairRepository extends JpaRepository<KeyPair, Long> {

    KeyPair findByName(String var1);

}
