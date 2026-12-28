package com.kpit.limas.service.flow;

import static org.junit.Assert.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.service.controller.LimasServiceApplicationRestTests;
import java.util.Date;
import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.ResultActions;

/**
 * The Class LicenseRequestFlowTest.
 */
class LicenseRequestFlowTest extends LimasServiceApplicationRestTests {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(LicenseRequestFlowTest.class);

    /** The product profile service. */
    @Autowired
    IproductProfileService productProfileService;

    /** The profile roles service. */
    @Autowired
    IprofileRolesService profileRolesService;

    /** The user. */
    User user;

    /** The product profile. */
    ProductProfile productProfile;

    /** The profile role. */
    ProfileRole profileRole;

    /**
     * Test license creation flow.
     */
    @Test
    void testLicenseCreationFlow() {

        String sysUser;
        try {
            sysUser = json(user);
            ResultActions actions = mockMvc.perform(post("/limas/api/users").content(sysUser).contentType(contentType)).andExpect(status().isCreated());
            String content = actions.andReturn().getResponse().getContentAsString();

            ObjectMapper mapper = new ObjectMapper();
            User savedUser = mapper.readValue(content, User.class);

            HardwareId hardwareId = savedUser.getHardwareIds().iterator().next();
            License license1 = new License(hardwareId, savedUser, new Date(), new Date(), true, productProfile, profileRole, new Date(), new Date());

            Set<License> licenses = new HashSet<>();
            licenses.add(license1);
            savedUser.setLicenses(licenses);
            savedUser.setHardwareId(hardwareId);
            User user = userService.updateUser(savedUser);
            assertTrue(user.getId() >= 0);
        } catch (Exception e) {
            LOGGER.error("Exception in testLicenseCreationFlow(): {}", e.getMessage());
        }

    }

    /**
     * Inits the.
     */
    @BeforeEach
    public void init() {
        Group group = new Group("Flow-Grp1", "comment", null, null, true);
        try {
            group = groupService.save(group);

            Set<HardwareId> hardwareIds = new HashSet<HardwareId>();
            hardwareIds.add(new HardwareId("123123123", "details flow", null, null));
            // Create user first and add to a group
            user = new User("flow_user", "flow_lastname", "flow_user@kpit.com", "KPIT", "3093809", "en", "password", group, hardwareIds, null, true, null);

            productProfile = new ProductProfile("Flow-Profile1", null, null, null);
            productProfile = productProfileService.save(productProfile);

            profileRole = new ProfileRole("Flow-ProfileRoleA", 100, productProfile.getId());
            profileRole = profileRolesService.save(profileRole);

        } catch (Exception ex) {
            LOGGER.error("Exception in testLicenseCreationFlow(): {}", ex.getMessage());
        }

    }
}
