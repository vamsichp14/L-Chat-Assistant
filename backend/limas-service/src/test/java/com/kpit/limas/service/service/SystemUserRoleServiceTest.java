package com.kpit.limas.service.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.service.AbstractLimasServiceTest;
import com.kpit.limas.service.api.IsystemUserRoleService;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;



/**
 * The Class SystemUserRoleServiceTest.
 */
class SystemUserRoleServiceTest extends AbstractLimasServiceTest {

    /** The system user role service. */
    @Autowired
    private IsystemUserRoleService systemUserRoleService;

    /** The system user role. */
    private SystemUserRole systemUserRole;


    /**
     * Test save system user role.
     *
     * @throws LimasException the limas exception
     */
    @Test
    @Order(1)
        void testSaveSystemUserRole() throws LimasException {
        systemUserRole = new SystemUserRole("Developer");
        systemUserRole = systemUserRoleService.save(systemUserRole);
        assertNotNull(systemUserRole);
    }


    /**
     * Test find one system user role.
     */
    @Test
    @Order(2)
        void testFindOneSystemUserRole() {
        SystemUserRole savedSystemUserRole = systemUserRoleService.findOne(systemUserRole.getId());
        assertNotNull(savedSystemUserRole);
        assertEquals(systemUserRole.getId(), savedSystemUserRole.getId());
    }
 
    /**
     * Test find all system user role.
     */
    @Test
    @Order(3)
    void testFindAllSystemUserRole() {
        List<SystemUserRole> systemUserRoles = systemUserRoleService.findAll();   
        assertEquals(3, systemUserRoles.size());
    }
    
    /**
     * Test find count of system user role.
     */
    @Test
    @Order(4)
    void testFindCountOfSystemUserRole() {
        long countOfSystemRole = systemUserRoleService.count();
        assertEquals(3, countOfSystemRole);
    }

    /**
     * Test update system user role.
     */
    @Test
    @Order(5)
    void testUpdateSystemUserRole() {
        try {
            systemUserRoleService.update(systemUserRole);
        } catch (LimasException e) {
            assertThat(e).isInstanceOf(LimasException.class).hasMessageStartingWith("Function not supported");

        }
    }
}
