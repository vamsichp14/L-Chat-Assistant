package com.kpit.limas.dao.repository.impl;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * The Class HashValueUtility.
 */
public class HashValueUtility {

    /** The Constant ONE. */
    private static final int ONE = 1;
    
    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(HashValueUtility.class);

    /**
     * Instantiates a new hash value utility.
     */
    private HashValueUtility() {
        // Utility class. Cannot be instantiated.
    }

    /**
     * Sets the hash value.
     *
     * @param userNameString the new hash value
     */
    public static String setHashValue(String userNameString) {
        String salt = generateSalt(5, 16);
        String userName = userNameString;
        userName = userName.concat(salt);
        StringBuilder hexString = new StringBuilder();
        try {
            MessageDigest msgDigest = MessageDigest.getInstance("SHA-256");
            byte[] encodedHash = msgDigest.digest(userName.getBytes(StandardCharsets.UTF_8));

            for (byte b : encodedHash) {
                String hex = String.format("%02x", b);
                if (hex.length() == ONE) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
        } catch (NoSuchAlgorithmException e) {
            SLF4JLOGGER.error("Error value crearting hash value {}", e.getMessage());
        }
        return hexString.toString();
    }

    private static String generateSalt(int intr, final int length) {
        final char[] alphaNumeric = createChars();
        int position = 0;
        char[] secret = new char[length];
        int interval = intr;
        for (int index = 0; index < length; index++) {
            if ((position + interval) >= alphaNumeric.length) {
                position = 0;
                interval++;
            }
            position += interval;
            secret[index] = alphaNumeric[position];
        }
        return new String(secret);
    }

    private static char[] createChars() {
        char[] string = new char[36];
        for (int i = 0, ch = 97; i < string.length - 10 && ch <= 122; i++, ch++) {
            string[i] = (char) ch;
        }
        for (int i = string.length - 10, ch = 48; i < string.length && ch <= 57; i++, ch++) {
            string[i] = (char) ch;
        }
        return string;
    }


}
