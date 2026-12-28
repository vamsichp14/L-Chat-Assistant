package com.kpit.limas.service.enc;

import java.nio.charset.StandardCharsets;
import java.security.InvalidAlgorithmParameterException;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.security.Security;
import java.security.spec.InvalidKeySpecException;
import java.util.Base64;
import javax.crypto.BadPaddingException;
import javax.crypto.Cipher;
import javax.crypto.IllegalBlockSizeException;
import javax.crypto.NoSuchPaddingException;
import javax.crypto.spec.IvParameterSpec;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * The Class EccDecrypt.
 */
public class EccDecrypt {

    /** The slf 4 j logger. */
    private static final Logger slf4jLogger = LoggerFactory.getLogger(EccDecrypt.class);

    /** The init vector. */
    String initVector = "RandomInitVector"; // 16 bytes IV

    /**
     * Decrypt data.
     *
     * @param msg the msg
     * @return the string
     * @throws InvalidKeySpecException the invalid key spec exception
     */
    //Not use in ZF flow
    @SuppressWarnings("java:S3329")
    public String decryptData(String msg) throws InvalidKeySpecException {
        Security.addProvider(new BouncyCastleProvider());
        var derivedSymmetricKey = CryptoUtils.deriveSymmetricKeyFromSharedSecretKey(false, null, null, null);
        var decryptedString = "";
        if (null == derivedSymmetricKey) {
            throw new InvalidKeySpecException("Symmetric key is null. Error while decrypting message " + msg);
        } else {
            Cipher ucipher;
            byte[] decryptedData = null;
            try {
                var iv = new IvParameterSpec(initVector.getBytes(StandardCharsets.UTF_8));
                ucipher = Cipher.getInstance(derivedSymmetricKey.getAlgorithm());
                ucipher.init(Cipher.DECRYPT_MODE, derivedSymmetricKey, iv);
                decryptedData = ucipher.doFinal(Base64.getDecoder().decode(msg.getBytes(StandardCharsets.US_ASCII)));
                decryptedString = new String(decryptedData, StandardCharsets.UTF_8);
            } catch (final NoSuchAlgorithmException e) {
                slf4jLogger.error("NoSuchAlgorithmException while getting instance of DES algorithm", e);
            } catch (final NoSuchPaddingException e) {
                slf4jLogger.error("NoSuchPaddingException while decoding the msg", e);
            } catch (final InvalidKeyException e) {
                slf4jLogger.error("InvalidKeyException", e);
            } catch (final IllegalBlockSizeException e) {
                slf4jLogger.error("IllegalBlockSizeException", e);
            } catch (final BadPaddingException e) {
                slf4jLogger.error("BadPaddingException", e);
            } catch (final InvalidAlgorithmParameterException e) {
                slf4jLogger.error("InvalidAlgorithmParameterException", e);
            }
        }
        return decryptedString;
    }
}
