package com.kpit.limas.service.enc;

import java.security.InvalidAlgorithmParameterException;
import java.security.InvalidKeyException;
import java.security.KeyFactory;
import java.security.NoSuchAlgorithmException;
import java.security.PublicKey;
import java.security.SecureRandom;
import java.security.spec.InvalidKeySpecException;
import java.security.spec.X509EncodedKeySpec;
import javax.crypto.BadPaddingException;
import javax.crypto.Cipher;
import javax.crypto.IllegalBlockSizeException;
import javax.crypto.KeyGenerator;
import javax.crypto.NoSuchPaddingException;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.bouncycastle.crypto.digests.SHA256Digest;
import org.bouncycastle.crypto.generators.KDF2BytesGenerator;
import org.bouncycastle.crypto.params.KDFParameters;


/**
 * The Class SymmetricKeyEncryptionUtility.
 */
public class SymmetricKeyEncryptionUtility {
    
    /** The Constant secureRandom. */
    private static final SecureRandom secureRandom = new SecureRandom();
    
    /**
     * Generate key.
     *
     * @param n the n
     * @return the secret key
     * @throws NoSuchAlgorithmException the no such algorithm exception
     */
    public SecretKey generateKey(int n) throws NoSuchAlgorithmException  {
        var keyGenerator = KeyGenerator.getInstance("AES");
        keyGenerator.init(n);
        return keyGenerator.generateKey();
    }

    /**
     * String to public key.
     *
     * @param publicKeyString the public key string
     * @return the public key
     * @throws NoSuchAlgorithmException the no such algorithm exception
     * @throws InvalidKeySpecException the invalid key spec exception
     */
    public PublicKey stringToPublicKey(String publicKeyString) throws NoSuchAlgorithmException, InvalidKeySpecException {
        byte[] publicKeyBytes = java.util.Base64.getDecoder().decode(publicKeyString);
        var publicKeySpec = new X509EncodedKeySpec(publicKeyBytes);
        var keyFactory = KeyFactory.getInstance("EC");
        return keyFactory.generatePublic(publicKeySpec);
    }
    
    /**
     * Derive key.
     *
     * @param initialSecret the initial secret
     * @param ephemeralKeyBytes the ephemeral key bytes
     * @return the byte[]
     */
    public byte[] deriveKey(byte[] initialSecret, byte[] ephemeralKeyBytes) {
        var kdfGenerator = new KDF2BytesGenerator(new SHA256Digest());
        kdfGenerator.init(new KDFParameters(initialSecret, ephemeralKeyBytes));
        var derivedKey = new byte[32];
        kdfGenerator.generateBytes(derivedKey, 0, 32);
        return derivedKey;
    }
    
    /**
     * Encrypt.
     *
     * @param data the data
     * @param symmetricKeyBytes the symmetric key bytes
     * @return the byte[]
     * @throws NoSuchAlgorithmException the no such algorithm exception
     * @throws NoSuchPaddingException the no such padding exception
     * @throws InvalidKeyException the invalid key exception
     * @throws InvalidAlgorithmParameterException the invalid algorithm parameter exception
     * @throws IllegalBlockSizeException the illegal block size exception
     * @throws BadPaddingException the bad padding exception
     */
    public byte[] encrypt(byte[] data, byte[] symmetricKeyBytes)
            throws NoSuchAlgorithmException, NoSuchPaddingException, InvalidKeyException, InvalidAlgorithmParameterException, IllegalBlockSizeException, BadPaddingException {
        var secretKeySpec = new SecretKeySpec(symmetricKeyBytes, "AES");
        var cipher = Cipher.getInstance("AES/GCM/NoPadding");
        var ivSize = 12;
        var nonce = new byte[ivSize];
        secureRandom.nextBytes(nonce);
        var tagSize = 128;
        cipher.init(Cipher.ENCRYPT_MODE, secretKeySpec, new GCMParameterSpec(tagSize, nonce));
        byte[] encryptedData = cipher.doFinal(data);
        var result = new byte[nonce.length + encryptedData.length];
        System.arraycopy(nonce, 0, result, 0, nonce.length);
        System.arraycopy(encryptedData, 0, result, nonce.length, encryptedData.length);
        return result;
    }
    
    /**
     * Decrypt.
     *
     * @param encryptedData the encrypted data
     * @param symmetricKeyBytes the symmetric key bytes
     * @return the byte[]
     * @throws NoSuchAlgorithmException the no such algorithm exception
     * @throws NoSuchPaddingException the no such padding exception
     * @throws InvalidKeyException the invalid key exception
     * @throws InvalidAlgorithmParameterException the invalid algorithm parameter exception
     * @throws IllegalBlockSizeException the illegal block size exception
     * @throws BadPaddingException the bad padding exception
     */
    public byte[] decrypt(byte[] encryptedData, byte[] symmetricKeyBytes)
            throws NoSuchAlgorithmException, NoSuchPaddingException, InvalidKeyException, InvalidAlgorithmParameterException, IllegalBlockSizeException, BadPaddingException {
        var ivSize = 12;
        var nonce = new byte[ivSize];
        System.arraycopy(encryptedData, 0, nonce, 0, ivSize);
        Cipher cipher = null;
        cipher = Cipher.getInstance("AES/GCM/NoPadding");
        var tagSize = 128;
        cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(symmetricKeyBytes, "AES"), new GCMParameterSpec(tagSize, nonce));
        int encryptedMessageLength = encryptedData.length - ivSize;
        var encryptedMessage = new byte[encryptedMessageLength];
        System.arraycopy(encryptedData, ivSize, encryptedMessage, 0, encryptedMessageLength);
        return cipher.doFinal(encryptedMessage);
    }
}
