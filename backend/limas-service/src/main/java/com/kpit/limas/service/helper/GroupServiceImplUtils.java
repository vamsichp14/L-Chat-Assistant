package com.kpit.limas.service.helper;

import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.service.dto.GroupDto;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * The Class GroupServiceImplUtils.
 */
@Component
public class GroupServiceImplUtils {

    /** The slf 4 j logger. */
    private static final Logger SLF4JLOGGER = LoggerFactory.getLogger(GroupServiceImplUtils.class);

    /** The user repository. */
    @Autowired
    private IuserRepository userRepository;

    /**
     * Dto mapping.
     *
     * @param group the group
     * @return the group dto
     */
    public GroupDto getDtoMapping(Group group) {
        return new GroupDto(group.getId(), group.getName(), group.getComment(), group.getParent(), group.getChildren(), group.isEnabled());
    }

    /**
     * Validate floating license configs.
     *
     * @param floatingLicenseConfigs the floating license configs
     * @throws LimasException the limas exception
     */
    public void validateFloatingLicenseConfigs(List<FloatingLicenseConfig> floatingLicenseConfigs)
            throws LimasException {
        if (null != floatingLicenseConfigs && !floatingLicenseConfigs.isEmpty()) {
            // cannot remove group

            final var errorMsg = "Group cannot be deleted as ";
            SLF4JLOGGER.debug(errorMsg);
            throw new LimasException("GRP-101 having of floating licenses :" + floatingLicenseConfigs.size(),
                    new LimasException("Group cannot be deleted as " + floatingLicenseConfigs.size()
                            + " Floating License Config(s) is/are associated to this Group"));
        }

    }

    /**
     * Check if a group or its children have users assigned to them.
     *
     * @param group the group
     * @throws LimasException the limas exception
     */
    public void checkUserGrouAssociation(final Group group) throws LimasException {
        final List<User> users = userRepository.findByGroupId(group.getId());
        if (null != users && !users.isEmpty()) {
            SLF4JLOGGER.debug("Group cannot be deleted if there are Users assigned to it");
            throw new LimasException("Group " + group.getName(),
                    new LimasException("Group cannot be deleted if there are Users assigned to it"));
        }
        final Set<Group> childGroups = group.getChildren();
        if (null != childGroups && !childGroups.isEmpty()) {
            for (final Group child : childGroups) {
                checkUserGrouAssociation(child);
            }
        }
    }

}
