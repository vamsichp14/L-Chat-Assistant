package com.kpit.limas.dto;

/**
 * The Class PasswordResetDto.
 */
public class PasswordResetDto {

    /** The email. */
    private String email;

    /** The password. */
    private String password;

    /**
     * Instantiates a new password reset dto.
     */
    public PasswordResetDto() {
    }

    /**
     * Instantiates a new password reset dto.
     *
     * @param email the email
     * @param password the password
     */
    public PasswordResetDto(String email, String password) {
        super();
        this.email = email;
        this.password = password;
    }

    /**
     * Gets the email.
     *
     * @return the email
     */
    public String getEmail() {
        return email;
    }

    /**
     * Sets the email.
     *
     * @param email the new email
     */
    public void setEmail(final String email) {
        this.email = email;
    }

    /**
     * Gets the password.
     *
     * @return the password
     */
    public String getPassword() {
        return password;
    }

    /**
     * Sets the password.
     *
     * @param password the new password
     */
    public void setPassword(final String password) {
        this.password = password;
    }
}
