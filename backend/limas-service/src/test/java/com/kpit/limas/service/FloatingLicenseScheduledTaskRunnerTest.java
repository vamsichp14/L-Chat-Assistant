package com.kpit.limas.service;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import com.kpit.limas.dao.entity.FloatingLicense;
import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.FloatingLicenseHistory;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IgroupRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import com.kpit.limas.dto.FloatingLicenseRequestDto;
import com.kpit.limas.service.api.IfloatingLicenseHistoryService;
import com.kpit.limas.service.api.IfloatingLicenseService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.exception.LimasException;
import java.util.Calendar;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import org.awaitility.Awaitility;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.ActiveProfiles;

/**
 * The Class FloatingLicenseScheduledTaskRunnerTest.
 */
@ActiveProfiles(profiles = { "testing" })
class FloatingLicenseScheduledTaskRunnerTest extends AbstractLimasServiceTest {

    /** The slf 4 j logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(FloatingLicenseScheduledTaskRunnerTest.class);

    /** The group repository. */
    @Autowired
    private IgroupRepository groupRepository;

    /** The product profile repository. */
    @Autowired
    private IproductProfileRepository productProfileRepository;

    /** The user service. */
    @Autowired
    private IuserService userService;

    /** The floating license service. */
    @Autowired
    private IfloatingLicenseService floatingLicenseService;

    /** The floating license history service. */
    @Autowired
    private IfloatingLicenseHistoryService floatingLicenseHistoryService;

    /** The floating license scheduled task runner. */
    @Autowired
    private FloatingLicenseScheduledTaskRunner floatingLicenseScheduledTaskRunner;

    /** The system user repository. */
    @Autowired
    private IsystemUserRepository systemUserRepository;

    /** The user. */
    User user = new User();

    /**
     * Test floating license cleanup.
     *
     * @throws InterruptedException the interrupted exception
     */
    @Test
     void testFloatingLicenseCleanup() throws InterruptedException {
        floatingLicenseScheduledTaskRunner.checkExpiredFloatingLicenses();
        Awaitility.await().atMost(5, TimeUnit.SECONDS).until(() -> {
            List<FloatingLicense> floatingLicenses = floatingLicenseService.findAll();
            return floatingLicenses.isEmpty();
        });

        final List<FloatingLicenseHistory> floatingLicensehistories = floatingLicenseHistoryService.findAll();
        assertTrue(!floatingLicensehistories.isEmpty());
        assertEquals(2, floatingLicensehistories.size());
    }

    /**
     * Inits the.
     */
    @BeforeEach
    public void init() {
        try {
            Group group = new Group("test-FL_License_TAKS", "FL_CONFIGFL_TAKS", null, null, true);
            group = groupRepository.save(group);

            Set<Group> groups = new HashSet<>();
            groups.add(group);

            SystemUser u = new SystemUser("sysuser123132", "firstname", "lastname", "e231@mail.com", "kpit", "787890", "ENG", "password", groups, null, null, true);

            u = systemUserRepository.save(u);

            ProductProfile productProfile = new ProductProfile("profile_name_for_flcFL__TAKS", null, null, null);
            productProfile = productProfileRepository.save(productProfile);

            // Create roles
            ProfileRole profileRoleAdmin = new ProfileRole("Admin1FL_TAKS", 1160, productProfile.getId());
            Set<ProfileRole> profileRoles = new HashSet<>();
            profileRoles.add(profileRoleAdmin);
            productProfile.setProfileRoles(profileRoles);
            productProfile = productProfileRepository.save(productProfile);

            final Calendar cal = Calendar.getInstance();
            cal.setTime(new Date());
            cal.add(Calendar.DATE, 3);

            FloatingLicenseConfig config = new FloatingLicenseConfig();
            config.setEnabled(true);
            config.setExpirationDate(cal.getTime());
            config.setMaintenanceDate(cal.getTime());
            config.setGroup(group);
            config.setProductProfile(productProfile);
            config.setProfileRole(productProfile.getProfileRoles().iterator().next());
            config.setSystemUser(u);
            config.setNumberOfLicenses(9);
            config.setMaxCheckoutTimeInHours(5);
            config.setAvailableForCheckout(false);
            config.setCreatedDate(cal.getTime());
            config.setModifiedDate(cal.getTime());

            Set<FloatingLicenseConfig> configs = new HashSet<>();
            configs.add(config);
            group.setFloatingLicenseConfigs(configs);
            group = groupRepository.save(group);
            HardwareId hardwareId = new HardwareId("djfldsjf23", "details", null, null);
            // Create user
            user = new User("firstName_fl_TAKS", "lastName_fl", "email_fl_TAKS", "company", "contact", "local", "password", group, null, null, true, null);
            user.setHardwareId(hardwareId);

            user = userService.save(user);

            FloatingLicenseRequestDto dto = new FloatingLicenseRequestDto(user.getId(), 0, user.getHardwareIds().iterator().next().getHardwareId(),
                    "profile_name_for_flcFL__TAKS");
            floatingLicenseService.save(dto);
        } catch (final LimasException e) {
            LOGGER.error(" Error in FloatingLicenseScheduledTaskRunnerTest:init(): {}", e.getMessage());
        }
    }
}
