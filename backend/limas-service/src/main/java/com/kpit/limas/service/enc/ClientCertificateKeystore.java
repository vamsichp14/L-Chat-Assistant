package com.kpit.limas.service.enc;

import com.kpit.limas.service.exception.LimasException;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.security.KeyPair;
import java.security.KeyStore;
import java.security.KeyStoreException;
import java.security.NoSuchAlgorithmException;
import java.security.PrivateKey;
import java.security.UnrecoverableKeyException;
import java.security.cert.Certificate;
import java.security.cert.CertificateException;
import java.security.cert.X509Certificate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * The Class ClientCertificateKeystore.
 */
public class ClientCertificateKeystore {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(ClientCertificateKeystore.class);

    /**
     * Read client certificate.
     *
     * @param keystoreFile the keystore file
     * @param password the password
     * @param privateKeyAlias the private key alias
     * @return the key pair
     * @throws LimasException the limas exception
     */
    public KeyPair readClientCertificate(String keystoreFile, String privateKeyAlias, char... password) throws LimasException {
        try {
            var keyStore = KeyStore.getInstance(KeyStore.getDefaultType());
            loadkeyStore(keyStore, keystoreFile, password);
            Certificate[] chain = keyStore.getCertificateChain(privateKeyAlias);
            X509Certificate clientCert = (X509Certificate) chain[0];
            var privateKey = (PrivateKey) keyStore.getKey(privateKeyAlias, password);
            return new KeyPair(clientCert.getPublicKey(), privateKey);
        } catch (KeyStoreException | NoSuchAlgorithmException | CertificateException | UnrecoverableKeyException e) {
            throw new LimasException("An error occurred while fetching PrivateKey from keystore file :" + e.getMessage(), e);
        }
    }

    /**
     * Loadkey store.
     *
     * @param keyStore the key store
     * @param keystoreFile the keystore file
     * @param password the password
     * @throws NoSuchAlgorithmException the no such algorithm exception
     * @throws CertificateException the certificate exception
     */
    private void loadkeyStore(KeyStore keyStore, String keystoreFile, char... password) throws NoSuchAlgorithmException, CertificateException {
        try (var fis = Files.newInputStream(Paths.get(keystoreFile))) {
            keyStore.load(fis, password);
        } catch (IOException e) {
            LOGGER.error("Exception while reading Client Certificate KeyStore: {}",  e.toString());
        }

    }
}
