package com.kpit.limas.service.enc;

import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.io.IOException;
import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import java.security.InvalidAlgorithmParameterException;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.security.Security;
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
 * The Class EccEncrypt.
 */
@SuppressFBWarnings("WI_MANUALLY_ALLOCATING_AN_AUTOWIRED_BEAN")
public class EccEncrypt {

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(EccEncrypt.class);
    
    /** The Constant secureRandom. */
    private static final SecureRandom secureRandom = new SecureRandom();
    
    /** The init vector. */
    String initVector = "RandomInitVector"; // 16 bytes IV

    /**
     * Encrypt data.
     *
     * @param rawData the raw data
     * @return the string
     */
    public String encryptData(String rawData) {
        Security.addProvider(new BouncyCastleProvider());
        
        String encodedEncryptedData = null;
        try {
            encodedEncryptedData = encrypt(rawData);
            
        } catch (final NoSuchAlgorithmException e) {
            SLF4JLOGGER.error("NoSuchAlgorithmException while getting instance of DES algorithm", e);
        } catch (final NoSuchPaddingException e) {
            SLF4JLOGGER.error("NoSuchPaddingException while decoding the msg", e);
        } catch (final InvalidKeyException e) {
            SLF4JLOGGER.error("InvalidKeyException", e);
        } catch (final IllegalBlockSizeException e) {
            SLF4JLOGGER.error("IllegalBlockSizeException", e);
        } catch (final BadPaddingException e) {
            SLF4JLOGGER.error("BadPaddingException", e);
        } catch (final UnsupportedEncodingException e) {
            SLF4JLOGGER.error("UnsupportedEncodingException", e);
        } catch (final IOException e) {
            SLF4JLOGGER.error("IOException while reading properties file", e);
        } catch (final InvalidAlgorithmParameterException e) {
            SLF4JLOGGER.error("InvalidAlgorithmParameterException", e);
        }
        return encodedEncryptedData;
    }
    
    private String encrypt(String rawData) throws IOException, NoSuchAlgorithmException, NoSuchPaddingException, InvalidKeyException,
        InvalidAlgorithmParameterException, IllegalBlockSizeException, BadPaddingException {
        var cryptoUtils = new CryptoUtils();

        var props = cryptoUtils.getEccEncryptionProperties();
        final String serverPrivateKey = props.getProperty("encryption.server.privatekey");
        final String clientPublicKeyX = props.getProperty("encryption.client.publickeyx");
        final String clientPublicKeyY = props.getProperty("encryption.client.publickeyy");
        var derivedSymmetricKey = CryptoUtils.deriveSymmetricKeyFromSharedSecretKey(true, serverPrivateKey, clientPublicKeyX, clientPublicKeyY);
        byte[] bytes = initVector.getBytes(StandardCharsets.UTF_8);
        secureRandom.nextBytes(bytes);
        
        String encodedEncryptedData = null;
        
        if (derivedSymmetricKey != null) {
            var iv = new IvParameterSpec(bytes);
            var ucipher = Cipher.getInstance(derivedSymmetricKey.getAlgorithm());
            ucipher.init(Cipher.ENCRYPT_MODE, derivedSymmetricKey, iv);
            byte[] encryptedData = ucipher.doFinal(rawData.getBytes(StandardCharsets.UTF_8));
            encodedEncryptedData = Base64.getEncoder().encodeToString(encryptedData);
        }
        return encodedEncryptedData;
    }
}
