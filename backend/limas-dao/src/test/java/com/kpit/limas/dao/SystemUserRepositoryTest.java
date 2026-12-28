package com.kpit.limas.dao;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import java.util.HashSet;
import java.util.Set;
import org.junit.Assert;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

/**
 * The Class SystemUserRepositoryTest.
 */
@DataJpaTest
 class SystemUserRepositoryTest {

    /** The group repository. */
    private final IgroupRepository groupRepository;

    /** The system user repository. */
    private final IsystemUserRepository systemUserRepository;

    /**
     * Instantiates a new system user repository test.
     *
     * @param groupRepository the group repository
     * @param systemUserRepository the system user repository
     */
    @Autowired
    SystemUserRepositoryTest(final IgroupRepository groupRepository, final IsystemUserRepository systemUserRepository) {
        this.groupRepository = groupRepository;
        this.systemUserRepository = systemUserRepository;
    }

    /**
     * Test system user repository.
     */
    @Test
     void testSystemUserRepository() {
        Group group = new Group("test", "test group data", null, null, true);
        Group parent = groupRepository.save(group);
        Set<Group> groups = new HashSet<>();
        groups.add(parent);
        SystemUser u = new SystemUser("sysuser", "firstname", "lastname", "e@mail.com", "kpit", "787890", "ENG",
                "password", groups, null, null, true);
        systemUserRepository.save(u);
        Assert.assertFalse(systemUserRepository.findAll().isEmpty());
        Assert.assertEquals(1, systemUserRepository.findAll().size());
    }

}
