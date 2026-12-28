package com.kpit.limas.dao;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.repository.IgroupRepository;
import org.junit.Assert;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

/**
 * The Class GroupRepositoryTest.
 */
@DataJpaTest
 class GroupRepositoryTest {

    /** The group repository. */
    private final IgroupRepository groupRepository;

    /**
     * Instantiates a new group repository test.
     *
     * @param groupRepository the group repository
     */
    @Autowired
    GroupRepositoryTest(final IgroupRepository groupRepository) {
        this.groupRepository = groupRepository;
    }

    /**
     * Test group repository.
     */
    @Test
     void testGroupRepository() {
        Group group = new Group("test1", "test group data", null, null, true);
        Group grpTest = groupRepository.save(group);
        Assert.assertEquals(group.getName(), grpTest.getName());
        Group group1 = new Group("test2", "test group data", null, null, true);
        Group grpTest1 = groupRepository.save(group1);
        Assert.assertNotEquals(grpTest.getId(), grpTest1.getId());
    }

    /**
     * Test sub group repository.
     */
    @Test
     void testSubGroupRepository() {
        Group group = new Group("parent", "test group data", null, null, true);
        Group parent = groupRepository.save(group);
        Group subGroup = new Group("testsub", "test sub group data", parent, null, true);
        Group subGroup2 = groupRepository.save(subGroup);
        Assert.assertEquals(subGroup.getName(), subGroup2.getName());
        Assert.assertTrue(subGroup2.getParent().isEnabled());
    }
}
