package com.kpit.limas.service.api.impl;

import com.kpit.limas.dao.config.entity.KeyPair;
import com.kpit.limas.dao.repository.IkeyPairRepository;
import com.kpit.limas.service.api.IkeyPairService;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.List;
import java.util.Optional;
import org.apache.commons.codec.binary.Base64;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The Class KeyPairServiceImpl.
 */
@SuppressFBWarnings(value = "WEAK_MESSAGE_DIGEST_MD5", justification = "Not used in Zf workflow")
@Service
public class KeyPairServiceImpl implements IkeyPairService {

    /** The logger. */
    private static final Logger logger = LoggerFactory.getLogger(KeyPairServiceImpl.class);

    /** The key pair repository. */
    @Autowired
    IkeyPairRepository keyPairRepository;

    /**
     * Find all.
     *
     * @return the list
     */
    @Override
    public List<KeyPair> findAll() {
        return keyPairRepository.findAll();
    }

    /**
     * Find one.
     *
     * @param id the id
     * @return the key pair
     */
    @Override
    public KeyPair findOne(long id) {
        Optional<KeyPair> value = keyPairRepository.findById(id);
        return value.orElseThrow();
    }

    /**
     * Count.
     *
     * @return the long
     */
    @Override
    public long count() {
        return keyPairRepository.count();
    }

    /**
     * Save.
     *
     * @param e the e
     * @return the key pair
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public KeyPair save(KeyPair e) {

        if (e
            .getName() == null || e.getName().isEmpty() || e.getPrivateKey() == null || e.getPrivateKey().isEmpty()
                || e.getPublicKey() == null || e.getPublicKey().isEmpty()) {
            return null;
        }

        try {
            KeyPair copy = new KeyPair(e.getName(), e.getPrivateKey(), e.getPublicKey(), e.isActive(), e.getKeyUid());
            String keyUidString = copy.getName() + copy.getPrivateKey() + copy.getPublicKey();
            MessageDigest md;
            byte[] thedigest = null;
            byte[] bytesOfMessage = keyUidString.getBytes(StandardCharsets.UTF_8);
            md = MessageDigest.getInstance("MD5");
            thedigest = md.digest(bytesOfMessage);
            copy.setKeyUid(Base64.encodeBase64String(thedigest));
            return keyPairRepository.save(copy);
        } catch (NoSuchAlgorithmException e1) {
            logger.error("Exception while genrating keyUID", e1);
        }
        return null;
    }

    /**
     * Delete.
     *
     * @param e the e
     * @return true, if successful
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = LimasException.class)
    public boolean delete(KeyPair e) throws LimasException {
        var result = false;
        try {
            keyPairRepository.delete(e);
            result = true;
        } catch (final Exception ex) {
            logger.error("Exception while deleting key pair", ex);
        }
        return result;
    }

    /**
     * Update.
     *
     * @param e the e
     * @return the key pair
     * @throws LimasException the limas exception
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, rollbackFor = Exception.class)
    public KeyPair update(KeyPair e) throws LimasException {
        Optional<KeyPair> value = keyPairRepository.findById(e.getId());
        KeyPair keyPair = value.orElseThrow();
        if (keyPair == null) {
            throw new LimasException("Error while updating keypair" + e.getId(),
                    new LimasException("Entity not found. Bad request"));
        }
        return keyPairRepository.save(e);
    }

}
