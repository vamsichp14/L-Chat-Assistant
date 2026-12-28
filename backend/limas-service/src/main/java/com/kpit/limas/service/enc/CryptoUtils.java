package com.kpit.limas.service.enc;

import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.InvalidAlgorithmParameterException;
import java.security.InvalidKeyException;
import java.security.Key;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.NoSuchAlgorithmException;
import java.security.spec.ECGenParameterSpec;
import java.security.spec.InvalidKeySpecException;
import java.security.spec.KeySpec;
import java.util.Base64;
import java.util.Properties;
import javax.crypto.KeyAgreement;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.DESKeySpec;
import javax.crypto.spec.SecretKeySpec;
import org.bouncycastle.jce.ECNamedCurveTable;
import org.bouncycastle.jce.spec.ECParameterSpec;
import org.bouncycastle.jce.spec.ECPrivateKeySpec;
import org.bouncycastle.jce.spec.ECPublicKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * The Class CryptoUtils.
 */
@Component
@SuppressFBWarnings("WI_MANUALLY_ALLOCATING_AN_AUTOWIRED_BEAN")
@SuppressWarnings("PMD.TooManyMethods")
public class CryptoUtils {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(CryptoUtils.class);

    private static final String ECC_CURVE_NAME = "Curve25519";

    /** The key handler. */
    @Autowired
    CustomKeyHandler keyHandler;

    /**
     * Gets the application properties.
     *
     * @return the application properties
     * @throws IOException Signals that an I/O exception has occurred.
     */
    public Properties getApplicationProperties() throws IOException {
        Properties props = null;
        try (var inputStream = getClass().getClassLoader().getResourceAsStream("application.properties")) {
            props = new Properties();
            var fileName = "application.properties";
            if (inputStream != null) {
                props.load(inputStream);
            } else {
                throw new FileNotFoundException(
                        "ECC Encryption : property file :" + fileName + " not found in the classpath");
            }
        } catch (RuntimeException ex) {
            LOGGER.error("Exception occured:", ex);
        }
        return props;
    }

    /**
     * Gets the ecc encryption properties.
     *
     * @return the ecc encryption properties
     * @throws IOException Signals that an I/O exception has occurred.
     */
    public Properties getEccEncryptionProperties() throws IOException {
        var props = getApplicationProperties();
        String keyAvailable = props.getProperty("encryption.keyavailable");
        if (Boolean.FALSE.toString().equals(keyAvailable)) {
            var eccKeyAgreement = new EccKeyAgreement();
            props = eccKeyAgreement.generateKeys();
        }
        return props;
    }

    /**
     * deriveSymmetricKeyFromSharedSecretKey.
     *
     * @param isEnc            the isEnc
     * @param serverPrivateKey the serverPrivateKey
     * @param clientPublicKeyX the clientPublicKeyX
     * @param clientPublicKeyY the clientPublicKeyY
     * @return the string
     */
    public static Key deriveSymmetricKeyFromSharedSecretKey(final boolean isEnc, final String serverPrivateKey,
            final String clientPublicKeyX, final String clientPublicKeyY) {
        KeySpec keySpec;
        Key derivedSymmetricKey = null;
        try {
            keySpec = new DESKeySpec(
                    isEnc ? generateSharedSecretKey(serverPrivateKey, clientPublicKeyX, clientPublicKeyY)
                            : generateSharedSecretKey());
            var secretKeyFactory = SecretKeyFactory.getInstance("DES");
            derivedSymmetricKey = secretKeyFactory.generateSecret(keySpec);
        } catch (final InvalidKeyException e) {
            LOGGER.error("InvalidKeyException while creating a DESKeySpec", e);
        } catch (final NoSuchAlgorithmException e) {
            LOGGER.error("NoSuchAlgorithmException while getting instance of DES algorithm", e);
        } catch (final InvalidKeySpecException e) {
            LOGGER.error("InvalidKeySpecException while generating a secret key", e);
        }
        return derivedSymmetricKey;
    }

    /**
     * Generate shared secret key.
     *
     * @return the byte[]
     */
    private static byte[] generateSharedSecretKey() {
        var genSharedSecretKey = new byte[0];
        var cryptoUtils = new CryptoUtils();
        try {
            var props = cryptoUtils.getEccEncryptionProperties();
            String clientPrivateKey = props.getProperty("encryption.client.privatekey");
            final String serverPublicKeyX = props.getProperty("encryption.server.publickeyx");
            final String ServerPublicKeyY = props.getProperty("encryption.server.publickeyy");
            var ecNamedCurveParameterSpec = ECNamedCurveTable.getParameterSpec(ECC_CURVE_NAME);
            ECParameterSpec ecParameterSpec = ECNamedCurveTable.getParameterSpec(ECC_CURVE_NAME);
            var x = new BigInteger(serverPublicKeyX, 16);
            var y = new BigInteger(ServerPublicKeyY, 16);
            var ecPublicKeySpec = new ECPublicKeySpec(
                    ecNamedCurveParameterSpec.getCurve().createPoint(x, y), ecParameterSpec);

            var ecPrivateKeySpec = new ECPrivateKeySpec(new BigInteger(clientPrivateKey, 16),
                    ecParameterSpec);
            genSharedSecretKey = generateSharedSecretKey(ecPublicKeySpec, ecPrivateKeySpec);
        } catch (final IOException e) {
            LOGGER.error("IOException while reading properties file", e);
        }
        return (new BigInteger(1, genSharedSecretKey).toString()).getBytes(StandardCharsets.UTF_8);
    }

    private static byte[] generateSharedSecretKey(ECPublicKeySpec ecPublicKeySpec, ECPrivateKeySpec ecPrivateKeySpec) {
        try {
            var keyFactory = KeyFactory.getInstance("ECDH");
            var publicKey = keyFactory.generatePublic(ecPublicKeySpec);
            var privateKey = keyFactory.generatePrivate(ecPrivateKeySpec);

            var ecdhU = KeyAgreement.getInstance("ECDH");
            ecdhU.init(privateKey);
            ecdhU.doPhase(publicKey, true);
            return ecdhU.generateSecret();
        } catch (final NoSuchAlgorithmException e) {
            LOGGER.error("NoSuchAlgorithmException while getting instance of ECDH algorithm", e);
        } catch (final InvalidKeySpecException e) {
            LOGGER.error("InvalidKeySpecException while generating public or private key", e);
        } catch (final InvalidKeyException e) {
            LOGGER.error("InvalidKeyException while initializinh private key", e);
        }
        return new byte[0];
    }

    /**
     * Generate shared secret key.
     *
     * @return the byte[]
     */
    private static byte[] generateSharedSecretKey(final String serverPrivateKey, final String clientPublicKeyX,
            String clientPublicKeyY) {
        var ecNamedCurveParameterSpec = ECNamedCurveTable.getParameterSpec(ECC_CURVE_NAME);
        ECParameterSpec ecParameterSpec = ECNamedCurveTable.getParameterSpec(ECC_CURVE_NAME);
        var x = new BigInteger(clientPublicKeyX, 16);
        var y = new BigInteger(clientPublicKeyY, 16);
        var ecPublicKeySpec = new ECPublicKeySpec(ecNamedCurveParameterSpec.getCurve().createPoint(x, y),
                ecParameterSpec);

        var ecPrivateKeySpec = new ECPrivateKeySpec(new BigInteger(serverPrivateKey, 16), ecParameterSpec);
        final byte[] genSharedSecretKey = generateSharedSecretKey(ecPublicKeySpec, ecPrivateKeySpec);
        return (new BigInteger(1, genSharedSecretKey).toString()).getBytes(StandardCharsets.UTF_8);
    }

    /**
     * Gets the public key.
     *
     * @return the public key
     * @throws LimasException the limas exception
     */
    public String getPublicKey() throws LimasException {
        var publicKey = keyHandler.getPublicKey();
        byte[] publicKeyBytes = publicKey.getEncoded();
        return Base64.getEncoder().encodeToString(publicKeyBytes);
    }

    /**
     * Generate signature.
     *
     * @param dataToSign the data to sign
     * @return the byte[]
     * @throws LimasException the limas exception
     */
    public byte[] generateSignature(byte[] dataToSign) throws LimasException {
        return keyHandler.generateSignature(dataToSign);
    }

    /**
     * generateDerivedSymmetricKey.
     *
     * @param secret the secret
     */
    public static SecretKeySpec generateDerivedSymmetricKey(String secret) {
        return new SecretKeySpec(fixSecret(secret, 16), "AES");
    }

    /**
     * Fix secret.
     *
     * @param s the s
     * @param length the length
     * @return the byte[]
     */
    public static byte[] fixSecret(String s, int length) {
        var sb = new StringBuilder(s);
        while (sb.length() < length) {
            sb.append(' ');
        }
        return sb.substring(0, length).getBytes(StandardCharsets.UTF_8);
    }
    
    /**
     * Generate key pair.
     *
     * @return the key pair
     * @throws NoSuchAlgorithmException the no such algorithm exception
     * @throws InvalidAlgorithmParameterException the invalid algorithm parameter exception
     */
    public KeyPair generateKeyPair() throws NoSuchAlgorithmException, InvalidAlgorithmParameterException {
        var keyGen = KeyPairGenerator.getInstance("EC");
        keyGen.initialize(new ECGenParameterSpec("secp256r1"));
        return keyGen.generateKeyPair();
    }

}
