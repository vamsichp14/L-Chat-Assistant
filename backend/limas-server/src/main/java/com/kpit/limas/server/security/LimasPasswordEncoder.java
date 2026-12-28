package com.kpit.limas.server.security;

import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * The Class LIMASPasswordEncoder.
 */
public class LimasPasswordEncoder implements PasswordEncoder {
    
    /**
     * matches.
     *
     * @param rawPassword the raw password
     * @param encodedPassword the raw encodedPassword
     * @return the string
     */
    @Override
    public boolean matches(CharSequence rawPassword, String encodedPassword) {
        return rawPassword.toString().equals(encodedPassword);
    }

    // We are not encoding the password as SHA-256 is used in front end to encode
    /**
     * Encode.
     *
     * @param rawPassword the raw password
     * @return the string
     */
    // the password
    @Override
    public String encode(CharSequence rawPassword) {
        return null;
    }

}
