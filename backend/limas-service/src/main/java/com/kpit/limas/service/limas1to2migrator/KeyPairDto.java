package com.kpit.limas.service.limas1to2migrator;

import com.kpit.limas.dao.config.entity.KeyPair;
import java.util.HashSet;
import java.util.Set;

/**
 * The Class KeyPairDto.
 *
 */
public class KeyPairDto {

    private Set<KeyPair> keyPairs = new HashSet<>();

    public Set<KeyPair> getKeyPairs() {
        return new HashSet<>(keyPairs);
    }

    public KeyPairDto(Set<KeyPair> keyPairs) {
        super();
        this.keyPairs = new HashSet<>(keyPairs);
    }

    public KeyPairDto() {
        super();
    }
}
