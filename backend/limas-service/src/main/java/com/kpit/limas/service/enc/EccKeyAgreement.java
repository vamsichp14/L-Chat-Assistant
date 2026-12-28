package com.kpit.limas.service.enc;

import java.math.BigInteger;
import java.security.InvalidAlgorithmParameterException;
import java.security.InvalidKeyException;
import java.security.KeyPairGenerator;
import java.security.NoSuchAlgorithmException;
import java.security.NoSuchProviderException;
import java.security.SecureRandom;
import java.security.Security;
import java.util.Properties;
import javax.crypto.KeyAgreement;
import org.bouncycastle.jce.ECNamedCurveTable;
import org.bouncycastle.jce.interfaces.ECPrivateKey;
import org.bouncycastle.jce.interfaces.ECPublicKey;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.jce.spec.ECParameterSpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * The Class EccKeyAgreement.
 */
public class EccKeyAgreement {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(EccKeyAgreement.class);

    /**
     * Generate keys.
     *
     * @return the properties
     */
    public Properties generateKeys() {
        Security.addProvider(new BouncyCastleProvider());
        KeyPairGenerator kpg;
        Properties props = null;

        try {
            kpg = KeyPairGenerator.getInstance("ECDH", "BC");
            ECParameterSpec ecParameterSpec = ECNamedCurveTable.getParameterSpec("Curve25519");
            kpg.initialize(ecParameterSpec, new SecureRandom());

            var keyPairServer = kpg.genKeyPair();
            ECPrivateKey serverPrivateKey = (ECPrivateKey) keyPairServer.getPrivate();

            var keyPairClient = kpg.genKeyPair();
            ECPrivateKey clientPrivateKey = (ECPrivateKey) keyPairClient.getPrivate();
            ECPublicKey clientPublicKey = (ECPublicKey) keyPairClient.getPublic();

            var ecdhU = KeyAgreement.getInstance("ECDH");
            ecdhU.init(serverPrivateKey);
            ecdhU.doPhase(clientPublicKey, true);
            ECPublicKey serverPublicKey = (ECPublicKey) keyPairServer.getPublic();
            var ecdhV = KeyAgreement.getInstance("ECDH");
            ecdhV.init(clientPrivateKey);
            ecdhV.doPhase(serverPublicKey, true);

            LOGGER.info("Server Private Key: {}", serverPrivateKey);
            LOGGER.info("Server Private Key: {}", serverPublicKey);

            LOGGER.info("Client Private Key: {}", clientPrivateKey);
            LOGGER.info("Client Private Key: {}", clientPublicKey);

            LOGGER.info("Secret computed by U: {}", (new BigInteger(1, ecdhU.generateSecret())));
            LOGGER.info("Secret computed by V: {}", (new BigInteger(1, ecdhV.generateSecret())));

        } catch (final NoSuchAlgorithmException e) {
            LOGGER.error("Exception while getting instance of KeyPairGenerator", e);
        } catch (final NoSuchProviderException e) {
            LOGGER.error("Exception while getting bouncy castle provider", e);
        } catch (final InvalidAlgorithmParameterException e) {
            LOGGER.error("Exception while initializing ECParameterSpec", e);
        } catch (final InvalidKeyException e) {
            LOGGER.error("Exception while initializing private and public key", e);
        }
        return props;
    }
}
