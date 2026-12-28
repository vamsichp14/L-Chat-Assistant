package com.kpit.limas.service.enc;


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
import org.apache.commons.codec.binary.Base64;
import org.bouncycastle.jce.ECNamedCurveTable;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.jce.spec.ECParameterSpec;
import org.bouncycastle.jce.spec.ECPrivateKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * The Class PasswordHash.
 */
public class PasswordHash {

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(PasswordHash.class);

    /** The Constant PRIVATEKEY. */
    private static final String PRIVATEKEY = "19333a13c8aeb9841933b1b19453ae499a0fa59ec6c5f3f302dbcc50a4c3c2eec546bb20b75fd771392426dc1b97c96";

    /** The Constant IDENTIFIER. */
    private static final String IDENTIFIER = "LIMAS LICENSE PASSWORD HASH";

    /** The Constant ECC_CURVE. */
    private static final String ECC_CURVE = "secp384r1";

    /** The Constant ECC_HASH_ALGORITHM. */
    private static final String ECC_HASH_ALGORITHM = "SHA256withECDSA";

    /** The Constant ECC_KEYFACTORY_ALGORITHM. */
    private static final String ECC_KEYFACTORY_ALGORITHM = "ECDH";

    /** The Constant ECC_SECURITY_PROVIDER. */
    private static final String ECC_SECURITY_PROVIDER = "BC";

    /** The Constant HASHVALUE_ASSIGN_EXCEPTION_MSG. */
    private static final String HASHVALUE_ASSIGN_EXCEPTION_MSG = "Exception while generating the hash value for the password caused by ";

    /**
     * Instantiates a new password hash.
     */
    public PasswordHash() {
        //Do nothing because of new password
    }
    

    /**
     * Hash password.
     *
     * @param password the password
     * @return the string
     */
    public String hashPassword(final String password) {
        Security.addProvider(new BouncyCastleProvider());
        String hashedPassword = null;
        try {
            ECParameterSpec ecParameterSpec = ECNamedCurveTable.getParameterSpec(ECC_CURVE);

            var ecPrivateKeySpec = new ECPrivateKeySpec(new BigInteger(PRIVATEKEY, 16), ecParameterSpec);
            var keyFactory = KeyFactory.getInstance(ECC_KEYFACTORY_ALGORITHM);
            var eccPrivateKey = keyFactory.generatePrivate(ecPrivateKeySpec);

            var ecdsa = Signature.getInstance(ECC_HASH_ALGORITHM, ECC_SECURITY_PROVIDER); // NOSONAR
            ecdsa.initSign(eccPrivateKey, new SecureRandom());
            String passwordToBeSigned = IDENTIFIER + password;
            byte[] passBytes = passwordToBeSigned.getBytes(StandardCharsets.UTF_8);

            ecdsa.update(passBytes);
            byte[] passSignature = ecdsa.sign();
            hashedPassword = new String(Base64.encodeBase64(passSignature), StandardCharsets.UTF_8);
        } catch (final InvalidKeyException e) {
            SLF4JLOGGER.error("InvalidKey {} {}", e.getMessage(), e);
        } catch (final NoSuchAlgorithmException | InvalidKeySpecException e) {
            SLF4JLOGGER.error("NoSuchAlgorithm {} {}", HASHVALUE_ASSIGN_EXCEPTION_MSG, e);
        } catch (final NoSuchProviderException e) {
            SLF4JLOGGER.error("NoSuchProvider {} {}", HASHVALUE_ASSIGN_EXCEPTION_MSG, e);
        } catch (final SignatureException e) {
            SLF4JLOGGER.error("Signature {} {}", HASHVALUE_ASSIGN_EXCEPTION_MSG, e);
        }

        return hashedPassword;
    }

}
