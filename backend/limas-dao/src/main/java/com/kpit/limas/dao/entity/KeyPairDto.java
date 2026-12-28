package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.Column;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * KeyPairDto mechanism for DTO.
 *
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class KeyPairDto {

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPublicKey() {
        return publicKey;
    }

    public void setPublicKey(String publicKey) {
        this.publicKey = publicKey;
    }

    public String getPrivateKey() {
        return privateKey;
    }

    public void setPrivateKey(String privateKey) {
        this.privateKey = privateKey;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public String getKeyUid() {
        return keyUid;
    }

    public void setKeyUid(String keyUid) {
        this.keyUid = keyUid;
    }

    /** The id. */
    private long id;

    /** The name. */
    private String name;
    
    /** The public key. */
    private String publicKey;
    
    /** The private key. */
    private String privateKey;

    /** The active. */
    private boolean active;

    /** The key UID. */
    @JsonProperty("keyUID")
    @Column(name = "keyUID")
    private String keyUid;
}
