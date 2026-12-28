package com.kpit.limas.service.enc;

import com.kpit.limas.service.exception.InvalidInputException;
import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import java.security.InvalidAlgorithmParameterException;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import javax.crypto.BadPaddingException;
import javax.crypto.Cipher;
import javax.crypto.IllegalBlockSizeException;
import javax.crypto.NoSuchPaddingException;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.apache.commons.codec.binary.Base64;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * The Class AESEcnProvider.
 */
@Component
public class AesEcnProvider {

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(AesEcnProvider.class);

    /** The key. */
    String key = "Bar12345Bar12345"; // 128 bit key

    /** The init vector. */
    String initVector = "RandomInitVector"; // 16 bytes IV

    /** The Failed to get the cipher instance. */
    private String failedGetInstance = "Failed to get the cipher instance";

    /**
     * Encrypt.
     *
     * @param value the value
     * @return the string
     * @throws UnsupportedEncodingException the Unsupported Encoding Exception
     * @throws NoSuchAlgorithmException the no such algorithm exception
     * @throws NoSuchPaddingException the no such padding exception
     * @throws InvalidKeyException the Invalid Algorithm Parameter Exception
     * @throws InvalidAlgorithmParameterException the Invalid Algorithm ParameterException
     * @throws IllegalBlockSizeException the Illegal BlockSize Exception
     * @throws BadPaddingException the BadPadding Exception
     */
    public String encrypt(String value) throws UnsupportedEncodingException, NoSuchAlgorithmException, NoSuchPaddingException, InvalidKeyException,
            InvalidAlgorithmParameterException, IllegalBlockSizeException, BadPaddingException {
        var skeySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "AES");
        return encrypt(value, skeySpec, initVector.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Encrypt.
     *
     * @param value the value
     * @param skeySpec the skey spec
     * @param initVector the init vector
     * @return the string
     * @throws NoSuchAlgorithmException the no such algorithm exception
     * @throws NoSuchPaddingException the no such padding exception
     * @throws InvalidKeyException the invalid key exception
     * @throws InvalidAlgorithmParameterException the invalid algorithm parameter exception
     * @throws IllegalBlockSizeException the illegal block size exception
     * @throws BadPaddingException the bad padding exception
     */
    public String encrypt(String value, SecretKeySpec skeySpec, byte[] initVector)
            throws NoSuchAlgorithmException, NoSuchPaddingException, InvalidKeyException, InvalidAlgorithmParameterException, IllegalBlockSizeException, BadPaddingException {
        GCMParameterSpec parameterSpec = new GCMParameterSpec(128, initVector);
        var cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, skeySpec, parameterSpec);
        byte[] encrypted = cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));
        var encodedvalue = Base64.encodeBase64String(encrypted);
        SLF4JLOGGER.info("encrypted string: {}", encodedvalue);
        return Base64.encodeBase64String(encrypted);
    }

    /**
     * Encrypts with AES/CBC/PKCS5Padding using the fixed key and IV. Kept only for the license payload so that it stays compatible with the
     * legacy LIMAS server and its clients.
     *
     * @param value the value
     * @return the base64 encoded cipher text
     * @throws NoSuchAlgorithmException the no such algorithm exception
     * @throws NoSuchPaddingException the no such padding exception
     * @throws InvalidKeyException the invalid key exception
     * @throws InvalidAlgorithmParameterException the invalid algorithm parameter exception
     * @throws IllegalBlockSizeException the illegal block size exception
     * @throws BadPaddingException the bad padding exception
     */
    public String encryptCbc(String value) throws NoSuchAlgorithmException, NoSuchPaddingException, InvalidKeyException, InvalidAlgorithmParameterException,
            IllegalBlockSizeException, BadPaddingException {
        var skeySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "AES");
        var iv = new IvParameterSpec(initVector.getBytes(StandardCharsets.UTF_8));
        var cipher = Cipher.getInstance("AES/CBC/PKCS5PADDING");
        cipher.init(Cipher.ENCRYPT_MODE, skeySpec, iv);
        return Base64.encodeBase64String(cipher.doFinal(value.getBytes(StandardCharsets.UTF_8)));
    }

    /**
     * Decrypt.
     *
     * @param encrypted the encrypted
     * @return the string
     * @throws InvalidInputException the no such algorithm exception
     * @throws UnsupportedEncodingException the unsupported encoding exception
     */
    public String decrypt(String encrypted) throws InvalidInputException, UnsupportedEncodingException {
        try {
            var skeySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "AES");
            GCMParameterSpec parameterSpec = new GCMParameterSpec(128, initVector.getBytes(StandardCharsets.UTF_8));
            var cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, skeySpec, parameterSpec);

            byte[] original = cipher.doFinal(Base64.decodeBase64(encrypted));

            return new String(original, StandardCharsets.UTF_8);
        } catch (NoSuchAlgorithmException | NoSuchPaddingException e) {
            throw new InvalidInputException(failedGetInstance, e);
        } catch (InvalidKeyException | InvalidAlgorithmParameterException e) {
            throw new InvalidInputException("Failed to initialize the cipher due to " + e.getMessage() + ". Please check the input and try again.", e);
        } catch (BadPaddingException | IllegalBlockSizeException e) {
            throw new InvalidInputException("Failed to decrypt the input due to " + e.getMessage() + "Please check the input and try again.", e);
        }
    }
}