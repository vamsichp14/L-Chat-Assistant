package com.kpit.limas.service.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.config.entity.KeyPair;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IkeyPairService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;



/**
 * The Class KeyPairServiceTest.
 */
class KeyPairServiceTest extends AbstractLimasServiceTest {

    /** The key pair service. */
    @Autowired
    private IkeyPairService keyPairService;

    /** The key pair. */
    private KeyPair keyPair;

    /** The key pair name. */
    private String kayPairName = "Mock-test-key-pair";

    /**
     * Test save.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
    void testSaveKeyPair() throws LimasException {
        keyPair = new KeyPair("Mock-test-key", "publicKey@1234", "privateKey@1234", false, "sajbsj");
        keyPair = keyPairService.save(keyPair);
        assertNotNull(keyPair);
        KeyPair keyPair1 = new KeyPair(null, null, null, false, null);
        keyPair1 = keyPairService.save(keyPair1);
        assertNull(keyPair1);
    }

    /**
     * Test update.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(2)
    void testUpdateKeyPair() throws LimasException {
        keyPair.setName("Mock-test-key-pair");
        keyPair = keyPairService.update(keyPair);
        assertEquals(keyPair.getName(), kayPairName);
    }


    /**
     * Test find all.
     */
    @Test
    @Order(3)
    void testFindAllKeyPair() {
        List<KeyPair> keypair = keyPairService.findAll();
        assertNotNull(keypair);

    }


    /**
     * Test find one keypair.
     */
    @Test
    @Order(5)
    void testFindOneKeypair() {
        KeyPair keyPair = keyPairService.findOne(1);
        assertNotNull(keyPair);
    }

    /**
     * Testcount.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(6)
    void testCountKeypair() throws LimasException {
        long count = keyPairService.count();
        assertEquals(1, count);
    }



    /**
     * Test delete.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(8)
    void testDelete() throws LimasException {
        boolean isDeleted = keyPairService.delete(keyPair);
        assertTrue(isDeleted);
    }
}
