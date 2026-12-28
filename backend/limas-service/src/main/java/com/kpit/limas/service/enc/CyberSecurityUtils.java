package com.kpit.limas.service.enc;

import com.kpit.limas.service.exception.LimasException;
import java.security.InvalidKeyException;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.NoSuchAlgorithmException;
import java.security.NoSuchProviderException;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.Signature;
import java.security.SignatureException;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.RSAPrivateKey;
import java.security.spec.InvalidKeySpecException;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Objects;
import org.springframework.stereotype.Service;

/**
 * The Class CyberSecurityUtils.
 */
@Service
public class CyberSecurityUtils {

    enum SignatureAlgo {
        RSA(RSAPrivateKey.class, "SHA256withRSA", "BC"), EC(ECPrivateKey.class, "SHA256withECDSA", null);

        private final Class<? extends PrivateKey> keyClass;
        private final String algorithm;
        private final String provider; // null → default provider

        SignatureAlgo(Class<? extends PrivateKey> keyClass, String algorithm, String provider) {
            this.keyClass = keyClass;
            this.algorithm = algorithm;
            this.provider = provider;
        }

        /**
         * Returns the enum that matches the supplied private‑key, or {@code null} if
         * none matches.
         */
        static SignatureAlgo forKey(PrivateKey key) {
            for (SignatureAlgo sa : values()) {
                if (sa.keyClass.isInstance(key)) {
                    return sa;
                }
            }
            return null;
        }

        String algorithm() {
            return algorithm;
        }

        String provider() {
            return provider;
        }
    }

    @FunctionalInterface
    interface Signer {
        byte[] sign(PrivateKey key, byte[] data) throws NoSuchAlgorithmException,
                                                       NoSuchProviderException,
                                                       InvalidKeyException,
                                                       SignatureException;
    }

    /**
     * Core signing operation – isolated from the public method so that the
     * cyclomatic complexity of the public API stays low.
     */
    private static byte[] doSign(PrivateKey key, byte[] data, Signer signer) throws LimasException {
        try {
            return signer.sign(key, data);
        } catch (NoSuchAlgorithmException | NoSuchProviderException | InvalidKeyException | SignatureException e) {
            throw new LimasException(
                    "Error while creating signature (" + signer.getClass().getSimpleName() + "): " + e.getMessage(), e);
        }
    }

    /**
     * String to key pair.
     *
     * @param privateKeyString the private key string
     * @param publicKeyString the public key string
     * @return the key pair
     * @throws LimasException the limas exception
     */
    public KeyPair stringToKeyPair(String privateKeyString, String publicKeyString) throws LimasException {
        PublicKey publicKey = null;
        PrivateKey privateKey = null;
        try {
            var factory = KeyFactory.getInstance("RSA");
            var publicKeySpec = new X509EncodedKeySpec(Base64.getDecoder().decode(publicKeyString));
            publicKey = factory.generatePublic(publicKeySpec);
            var privateKeySpec = new PKCS8EncodedKeySpec(Base64.getDecoder().decode(privateKeyString));
            privateKey = factory.generatePrivate(privateKeySpec);
        } catch (InvalidKeySpecException | NoSuchAlgorithmException e) {
            throw new LimasException("Exception while retriving key from string  :" + e.getMessage(), e);
        }
        return new KeyPair(publicKey, privateKey);
    }

    /**
     * Creates a digital signature using the provided private key.
     *
     * @param privateKey The private key used for signing.
     * @param data The data to be signed.
     * @return A byte array representing the digital signature.
     * @throws LimasException If there is an issue with creating the signature.
     */
    public byte[] createSignature(final PrivateKey privateKey, final byte[] data) throws LimasException {
        // ---- 1. Guard clauses (no branching beyond these two) ----
        Objects.requireNonNull(privateKey, "privateKey must not be null");
        Objects.requireNonNull(data,         "data must not be null");

        // ---- 2. Determine algorithm ----
        SignatureAlgo algo = SignatureAlgo.forKey(privateKey);
        if (algo == null) {
            throw new LimasException(
                "Unsupported PrivateKey type: " + privateKey.getAlgorithm());
        }

        // ---- 3. Build a Signer lambda that knows the algorithm/provider ----
        Signer signer = (key, payload) -> {
            Signature sig = (algo.provider() != null)
                    ? Signature.getInstance(algo.algorithm(), algo.provider())
                    : Signature.getInstance(algo.algorithm());
            sig.initSign(key);
            sig.update(payload);
            return sig.sign();
        };

        // ---- 4. Perform the signing (exception handling lives in doSign) ----
        return doSign(privateKey, data, signer);
    }
}
