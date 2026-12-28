package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.User;
import java.util.Map;



/**
 * The Class EncryptedUserDto.
 */
public class EncryptedUserDto {

    /** The user. */
    private User user;

    /** The is ecc encrypted. */
    /*
     * By default true: ECC encryption is applied To get AES encrypted license set
     * flag to false
     */
    private boolean isEccEncrypted = true;

    /** The license. */
    private Map<String, Object> license = null;

    /**
     * Gets the user.
     *
     * @return the user
     */
    public User getUser() {
        return user;
    }

    /**
     * Sets the user.
     *
     * @param user the new user
     */
    public void setUser(User user) {
        this.user = user;
    }

    /**
     * Checks if is ecc encrypted.
     *
     * @return true, if is ecc encrypted
     */
    public boolean isEccEncrypted() {
        return isEccEncrypted;
    }

    /**
     * Sets the ecc encrypted.
     *
     * @param isEccEncrypted the new ecc encrypted
     */
    public void setEccEncrypted(boolean isEccEncrypted) {
        this.isEccEncrypted = isEccEncrypted;
    }

    /**
     * Gets the license.
     *
     * @return the license
     */
    public Map<String, Object> getLicense() {
        return license;
    }

    /**
     * Sets the license.
     *
     * @param license the license
     */
    public void setLicense(Map<String, Object> license) {
        this.license = license;
    }

    /**
     * Instantiates a new encrypted user dto.
     *
     * @param user the user
     */
    public EncryptedUserDto(User user) {
        super();
        this.user = user;
    }

    /**
     * Instantiates a new encrypted user dto.
     *
     * @param user the user
     * @param isEccEncrypted the is ecc encrypted
     */
    public EncryptedUserDto(User user, boolean isEccEncrypted) {
        super();
        this.user = user;
        this.isEccEncrypted = isEccEncrypted;
    }

    /**
     * Instantiates a new encrypted user dto.
     */
    public EncryptedUserDto() {
        super();
    }
}
