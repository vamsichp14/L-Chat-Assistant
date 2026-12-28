package com.kpit.limas.dto;

import java.util.List;

/**
 * The Class FeatureAuthorizationResponseDto.
 */
public class FeatureAuthorizationResponseDto {

    /** The feature authorizations. */
    private List<FeatureAuthorization> featureAuthorizations;
    
    /** The email. */
    private String email;
    
    /** The message. */
    private String message;

    /**
     * Gets the feature authorizations.
     *
     * @return the feature authorizations
     */
    public List<FeatureAuthorization> getFeatureAuthorizations() {
        return featureAuthorizations;
    }

    /**
     * Sets the feature authorizations.
     *
     * @param featureAuthorizations the new feature authorizations
     */
    public void setFeatureAuthorizations(final List<FeatureAuthorization> featureAuthorizations) {
        this.featureAuthorizations = featureAuthorizations;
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
     * Gets the message.
     *
     * @return the message
     */
    public String getMessage() {
        return message;
    }

    /**
     * Sets the message.
     *
     * @param message the new message
     */
    public void setMessage(final String message) {
        this.message = message;
    }

}
