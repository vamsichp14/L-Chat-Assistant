package com.kpit.limas.dao;

import static org.junit.Assert.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.kpit.limas.dao.repository.impl.HashValueUtility;
import org.junit.jupiter.api.Test;

/**
 * The Class HashValueUtilityTest.
 */
class HashValueUtilityTest {
 
    /**
     * Test set hash value valid input.
     */
    @Test
    void testSetHashValueValidInput() {
        String hash = HashValueUtility.setHashValue("updateuser@kpit.com");
        assertTrue(hash.length() > 0, "Hash value should not be empty.");
        assertEquals("7d66a7db04bf41dafdf5248e56b8306723c6c839d066d064fd79c79731b89273", hash);
    }

}
