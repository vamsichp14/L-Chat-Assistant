package com.kpit.limas.dao.config.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/**
 * The Class KeyPair.
 */
@Entity
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class KeyPair {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The name. */
    private String name;

    /** The public key. */
    // @Column(columnDefinition="text") reverting as test cases are failing
    private String publicKey;

    /** The private key. */
    // @Column(columnDefinition="text") reverting as test cases are failing
    private String privateKey;

    /** The active. */
    private boolean active;

    /** The key UID. */
    @JsonProperty("keyUID")
    @Column(name = "keyUID")
    private String keyUid;

    /**
     * Instantiates a new key pair.
     */
    public KeyPair() {
    }

    /**
     * Instantiates a new key pair.
     *
     * @param name the name
     * @param publicKey the public key
     * @param privateKey the private key
     * @param active the active
     * @param keyUid the key UID
     */
    public KeyPair(final String name, final String publicKey, final String privateKey, final boolean active,
            final String keyUid) {
        super();
        this.name = name;
        this.publicKey = publicKey;
        this.privateKey = privateKey;
        this.active = active;
        this.keyUid = keyUid;
    }

    /**
     * Gets the name.
     *
     * @return the name
     */
    public String getName() {
        return name;
    }

    /**
     * Sets the name.
     *
     * @param name the new name
     */
    public void setName(final String name) {
        this.name = name;
    }

    /**
     * Gets the public key.
     *
     * @return the public key
     */
    public String getPublicKey() {
        return publicKey;
    }

    /**
     * Sets the public key.
     *
     * @param publicKey the new public key
     */
    public void setPublicKey(final String publicKey) {
        this.publicKey = publicKey;
    }

    /**
     * Gets the private key.
     *
     * @return the private key
     */
    public String getPrivateKey() {
        return privateKey;
    }

    /**
     * Sets the provate key.
     *
     * @param privateKey the new provate key
     */
    public void setProvateKey(final String privateKey) {
        this.privateKey = privateKey;
    }

    /**
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }

    /**
     * Gets the key UID.
     *
     * @return the key UID
     */
    public String getKeyUid() {
        return keyUid;
    }

    /**
     * Sets the key UID.
     *
     */
    public void setKeyUid(final String keyUid) {
        this.keyUid = keyUid;
    }

    /**
     * Checks if is active.
     *
     * @return true, if is active
     */
    public boolean isActive() {
        return active;
    }

    /**
     * Sets the active.
     *
     * @param active the new active
     */
    public void setActive(final boolean active) {
        this.active = active;
    }
}
