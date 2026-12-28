package com.kpit.limas.service;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.SystemUserRole;
import com.kpit.limas.service.api.IgroupService;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IprofileRolesService;
import com.kpit.limas.service.api.IsystemUserRoleService;
import com.kpit.limas.service.api.IsystemUserService;
import com.kpit.limas.service.exception.LimasException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.apache.commons.lang3.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * The Class LimasDbInitializer.
 */
@Component
public class LimasDbInitializer {


    /** The Constant UPDATE_SERVER_ADMIN. */
    public static final String UPDATE_SERVER_ADMIN = "updateServerAdmin";

    /** The Constant TOKEN_USER_ADMIN. */
    public static final String TOKEN_USER_ADMIN = "dG9rZW51c2Vy";
    
    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(LimasDbInitializer.class);
    
    /**
     * LIMASROOTGROUP will provide group.
     */
    private static final String LIMASROOTGROUP = "LIMAS-Root-Group";  
    
    /**
     * ADMIN will provide role.
     */
    private static final String ADMIN = "admin";
    
    /**
     * ADMINISTRATOR will provide role for administrator.
     */
    private static final String ADMINISTRATOR = "Administrator";
    
    /**
     * DEFAULTUSER will provide role for DEFAULTUSER.
     */
    
    private static final String DEFAULTUSER = "Default-User";

    
    /**
     * ADMINADEFAULT will provide role for DEFAULTUSER AS ADMIN.
     */
    
    private static final String ADMINADEFAULT = "admin@default.com";
    
    /**
     * PASSWORD will provide role for DEFAULTUSER AS ADMIN.
     */
    
    
    private static final String PASSWORD = "sedfgwefpoi3ldowe";

    
    /**
     * ADMINPASS is password of admin.
     */
    
    private static final String ADMINPASS = "6a934b45144e3758911efa29ed68fb2d420fa7bd568739cdcda9251fa9609b1e";
    
    
    /**
     * SYSUSERPASS is systemPassword.
     */
    
    private static final String SYSUSERPASS = "e6b839dc116fa43b949d08305f12328b3b871d3ff9c23b22fdfc1ca9253c4735";
    
    
    /**
     * USERPASS is user password.
     */
    
    private static final String USERPASS = "gDB7bW65b374xPjKSKTq";
    
    
    /**
     * HIDDENPASS is hidden pass.
     */
    private static final String HIDDENPASS = "dG9rZW51c2VyOlNlY3VyZUAwNQ==";
    

    /** The system user service. */
    @Autowired
    private IsystemUserService systemUserService;

    /** The system user role service. */
    @Autowired
    private IsystemUserRoleService systemUserRoleService;

    /** The group service. */
    @Autowired
    private IgroupService groupService;


    
    
    
    /** The product profile service. */
    @Autowired
    IproductProfileService productProfileService;

    /** The profile roles service. */
    @Autowired
    IprofileRolesService profileRolesService;


    /**
     * Initialize.
     *
     * @throws LimasException the limas exception
     */
    public void initialize() throws LimasException {
        SLF4JLOGGER.info("Inserting System Setup Data - Start");
        saveSystemUser();
        SLF4JLOGGER.info("Inserting System Setup Data - End");
    }

    /**
     * Save system user.
     *
     * @throws LimasException the limas exception
     */
    private void saveSystemUser() throws LimasException {

        // create default defSystem User Roles. There should not be any roles
        // for first start up
        List<SystemUserRole> role = systemUserRoleService.findAll();
        SystemUserRole adminRole = null;
        if (null == role || role.isEmpty()) {
            adminRole = systemUserRoleService.save(new SystemUserRole("ADMIN_USER"));
            systemUserRoleService.save(new SystemUserRole("SUPER_USER"));
            SLF4JLOGGER.info("Inserted Role {} and {}", "ADMIN_USER", "SUPER_USER");
        }

        // Create Default Group
        Set<Group> groups = new HashSet<>();
        if (null == groupService.findByName(LIMASROOTGROUP)) {
            groups.add(groupService.save(new Group(LIMASROOTGROUP, "This is a default group", null, null, true)));
            SLF4JLOGGER.info("Inserted Group {}", LIMASROOTGROUP);
        } else {
            groups.add(groupService.findByName(LIMASROOTGROUP));
        }

        // Create default users
        // this default admin is used by the customer.
        // Password can be changed
        if (null == systemUserService.findByUserName(ADMIN)) {
            SystemUser defaultAdmin = new SystemUser(ADMIN, "", ADMINISTRATOR, DEFAULTUSER, ADMINADEFAULT,
                    "", "", ADMINPASS, groups, null, adminRole,
                    true);
            defaultAdmin.setPrivate(true);
            defaultAdmin.setDefault(true);
            systemUserService.save(defaultAdmin);
            SLF4JLOGGER.info("Inserted User {}", ADMIN);
        }

        // this private admin is used to allow basic communication
        // between UI and server
        if (null == systemUserService.findByUserName(PASSWORD)) {
            SystemUser defaultAdminHidden = new SystemUser(PASSWORD, StringUtils.EMPTY, StringUtils.EMPTY,
                    StringUtils.EMPTY, StringUtils.EMPTY, StringUtils.EMPTY, StringUtils.EMPTY,
                    SYSUSERPASS, groups, null, adminRole, true);
            defaultAdminHidden.setPrivate(true);
            systemUserService.save(defaultAdminHidden);
        }

        // this private admin is used to allow basic communication
        // between UI and server
        if (null == systemUserService.findByUserName(UPDATE_SERVER_ADMIN)) {
            SystemUser defaultUpdateServerAdminHidden = new SystemUser(UPDATE_SERVER_ADMIN, StringUtils.EMPTY, StringUtils.EMPTY,
                    StringUtils.EMPTY, StringUtils.EMPTY, StringUtils.EMPTY, StringUtils.EMPTY,
                    USERPASS, groups, null, adminRole, true);
            defaultUpdateServerAdminHidden.setPrivate(true);
            systemUserService.save(defaultUpdateServerAdminHidden);
        }

        if (null == systemUserService.findByUserName(TOKEN_USER_ADMIN)) {
            SystemUser defaultUpdateServerAdminHidden = new SystemUser(TOKEN_USER_ADMIN, StringUtils.EMPTY, StringUtils.EMPTY,
                    StringUtils.EMPTY, StringUtils.EMPTY, StringUtils.EMPTY, StringUtils.EMPTY,
                    HIDDENPASS, groups, null, adminRole, true);
            defaultUpdateServerAdminHidden.setPrivate(true);
            systemUserService.save(defaultUpdateServerAdminHidden);
        }
    }
}
