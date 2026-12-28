package com.kpit.limas.service.enc;

import com.kpit.limas.service.exception.LimasException;
import java.io.IOException;
import java.security.KeyPair;
import java.security.PublicKey;
import java.security.cert.CertificateException;
import java.security.cert.CertificateFactory;

/**
 * This interface represents a custom key handler for generating signatures and
 * retrieving public keys.
 */
public interface CustomKeyHandler {

    /**
     * Generates a signature.
     *
     * @param dataToSign the data.
     * @return The generated signature.
     * @throws The LimasException.
     */
    byte[] generateSignature(byte[] dataToSign) throws LimasException;

    /**
     * Retrieves the public key.
     *
     * @return The public key.
     * @throws LimasException The LimasException.
     */
    PublicKey getPublicKey() throws LimasException;

    /**
     * Gets the key pair.
     *
     * @return the key pair
     * @throws LimasException the limas exception
     */
    KeyPair getKeyPair() throws LimasException;
    

    /**
     * Store key pair.
     *
     * @param keyPair the key pair
     * @return the key pair
     */
    KeyPair storeKeyPair(KeyPair keyPair);
    

    /**
     * Read pem cert.
     *
     * @param cf the cf
     * @param location the location
     * @return the java.security.cert. certificate
     * @throws CertificateException the Certificate Exception
     * @throws IOException the Io Exception
     */
    java.security.cert.Certificate readPemCert(CertificateFactory cf, String location) throws IOException, CertificateException;
    
    /**
     * Gets the secrets.
     *
     * @param keyName the key name
     * @return the secrets
     * @throws LimasException the limas exception
     */
    String getSecrets(String keyName) throws LimasException;
}
