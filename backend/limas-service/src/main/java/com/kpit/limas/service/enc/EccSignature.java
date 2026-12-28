package com.kpit.limas.service.enc;

import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.KeyFactory;
import java.security.NoSuchAlgorithmException;
import java.security.NoSuchProviderException;
import java.security.SecureRandom;
import java.security.Security;
import java.security.Signature;
import java.security.SignatureException;
import java.security.spec.InvalidKeySpecException;
import java.util.Base64;
import org.bouncycastle.jce.ECNamedCurveTable;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.jce.spec.ECParameterSpec;
import org.bouncycastle.jce.spec.ECPrivateKeySpec;
import org.bouncycastle.jce.spec.ECPublicKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * The Class EccSignature.
 */
@SuppressFBWarnings(value = "WEAK_MESSAGE_DIGEST_SHA1", justification = "Not in ZF workFlow")
@SuppressWarnings("findsecbugs:WEAK_MESSAGE_DIGEST_SHA1")
public class EccSignature {

    /** The Constant EC_PARAMETER_SPEC. */
    private static final String EC_PARAMETER_SPEC = "secp384r1";

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(EccSignature.class);

    /** The private key. */
    private String privateKey = "19333a13c8aeb9841933b1b19453ae499a0fa59ec6c5f3f302dbcc50a4c3c2eec546bb20b75fd771392426dc1b97c96";

    /** The public key X. */
    private String publicKeyX = "c6619c4b8e2a3565a14bf4cc749139ef730350c7f0beec80af7651526b4e7a792455befdc4f7d607997cb2e34e7bf311";

    /** The public key Y. */
    private String publicKeyY = "1b94fbb91e908a08b6ca237e2ef9bfa6d5d8029304e3affb8701d81831ce6d0690ba8ea36eadfe5314f9104a0655dffd";

    /** The identifier. */
    private String identifier = "LIMAS LICENSE";

    /**
     * Assign signature.
     *
     * @param message the message
     * @return the string
     */
    public String assignSignature(String message, String algorithm) {
        Security.addProvider(new BouncyCastleProvider());
        String signature = null;
        try {
            ECParameterSpec ecParameterSpec = ECNamedCurveTable.getParameterSpec(EC_PARAMETER_SPEC);

            var ecPrivateKeySpec = new ECPrivateKeySpec(new BigInteger(this.privateKey, 16), ecParameterSpec);
            var keyFactory = KeyFactory.getInstance("ECDH");
            var privateKeyForSinagture = keyFactory.generatePrivate(ecPrivateKeySpec);

            var ecdsa = Signature.getInstance(algorithm, "BC");
            ecdsa.initSign(privateKeyForSinagture, new SecureRandom());
            String msgTobeSigned = this.identifier + message;
            byte[] msgBytes = msgTobeSigned.getBytes(StandardCharsets.UTF_8);

            ecdsa.update(msgBytes);
            byte[] msgSignature = ecdsa.sign();
            signature = Base64.getEncoder().encodeToString(msgSignature);
        } catch (NoSuchAlgorithmException e) {
            SLF4JLOGGER.error("NoSuchAlgorithmException while getting instance of ECDH algorithm", e);
        } catch (InvalidKeyException e) {
            SLF4JLOGGER.error("InvalidKeyException", e);
        } catch (NoSuchProviderException e) {
            SLF4JLOGGER.error("NoSuchProviderException while getting BouncyCastleProvider", e);
        } catch (InvalidKeySpecException e) {
            SLF4JLOGGER.error("InvalidKeySpecException", e);
        } catch (SignatureException e) {
            SLF4JLOGGER.error("SignatureException while signing the message", e);
        }
        return signature;
    }


    /**
     * Verify signature.
     *
     * @param msgSignature the msg signature
     * @param message      the message
     * @return true, if successful
     */
    public boolean verifySignature(byte[] msgSignature, String message) {
        var result = false;
        try {
            var ecNamedCurveParameterSpec = ECNamedCurveTable.getParameterSpec(EC_PARAMETER_SPEC);
            ECParameterSpec ecParameterSpec = ECNamedCurveTable.getParameterSpec(EC_PARAMETER_SPEC);
            var x = new BigInteger(this.publicKeyX, 16);
            var y = new BigInteger(this.publicKeyY, 16);
            var ecPublicKeySpec = new ECPublicKeySpec(ecNamedCurveParameterSpec.getCurve().createPoint(x, y), ecParameterSpec);
            var keyFactory = KeyFactory.getInstance("ECDH");
            var publicKey = keyFactory.generatePublic(ecPublicKeySpec);
            String msgToBeVerified = this.identifier + message;
            byte[] msgBytes = msgToBeVerified.getBytes(StandardCharsets.UTF_8);
            Signature signature;
            signature = Signature.getInstance("SHA1withECDSA", "BC"); // NOSONAR
            signature.initVerify(publicKey);
            signature.update(msgBytes);
            result = signature.verify(Base64.getDecoder().decode(msgSignature));
        } catch (InvalidKeyException e) {
            SLF4JLOGGER.error("InvalidKeyException", e);
        } catch (NoSuchAlgorithmException e) {
            SLF4JLOGGER.error("NoSuchAlgorithmException while getting instance of ECDH algorithm", e);
        } catch (InvalidKeySpecException e) {
            SLF4JLOGGER.error("InvalidKeySpecException", e);
        } catch (NoSuchProviderException e) {
            SLF4JLOGGER.error("NoSuchProviderException while getting BouncyCastleProvider", e);
        } catch (SignatureException e) {
            SLF4JLOGGER.error("SignatureException while signing the message", e);
        }

        return result;
    }

}
