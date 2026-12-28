package com.kpit.limas.service.helper;

import com.kpit.limas.dao.entity.FloatingLicenseConfig;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dto.ReportFloatingLicenseConfigDto;
import com.kpit.limas.service.api.impl.LicenseServiceImpl;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/**
 * The Class FloatingLicenseConfigServiceIUtils.
 */
@Component
public class FloatingLicenseConfigServiceUtils {

    /**
     * Gets the expiration date predicate.
     *
     * @param cb the cb
     * @param flc the flc
     * @param reportFloatingLicenseConfig the report floating license config
     * @return the expiration date predicate
     */
    public Predicate getExpirationDatePredicate(final CriteriaBuilder cb, final Root<FloatingLicenseConfig> flc,
        final ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) {
        return reportFloatingLicenseConfig.getExpirationDate() != null ? cb.lessThanOrEqualTo(flc.get(LimasConstants.EXPIRATION_DATE),
            LicenseServiceImpl.addNumberOfDaysToDate(reportFloatingLicenseConfig.getExpirationDate(), 1)) : null;
    }

    /**
     * Gets the maintenance date predicate.
     *
     * @param cb the cb
     * @param flc the flc
     * @param reportFloatingLicenseConfig the report floating license config
     * @return the maintenance date predicate
     */
    public Predicate getMaintenanceDatePredicate(final CriteriaBuilder cb, final Root<FloatingLicenseConfig> flc,
        final ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) {
        return reportFloatingLicenseConfig.getMaintenanceDate() != null ? cb.lessThanOrEqualTo(flc.get(LimasConstants.MAINTENANCE_DATE),
            LicenseServiceImpl.addNumberOfDaysToDate(reportFloatingLicenseConfig.getMaintenanceDate(), 1)) : null;
    }

    /**
     * Gets the profile predicate.
     *
     * @param cb the cb
     * @param flc the flc
     * @param profilelist the profilelist
     * @return the profile predicate
     */
    public Predicate getProfilePredicate(final CriteriaBuilder cb, final Root<FloatingLicenseConfig> flc, Collection<Long> profilelist) {
        return !profilelist.isEmpty() ? flc.get(LimasConstants.PRODUCT_PROFILE).get("id").in(profilelist) : null;
    }

    /**
     * Gets the group predicate.
     *
     * @param cb the cb
     * @param flc the flc
     * @param grouplist the grouplist
     * @return the group predicate
     */
    public Predicate getGroupPredicate(final CriteriaBuilder cb, final Root<FloatingLicenseConfig> flc, Collection<Long> grouplist) {
        return !grouplist.isEmpty() ? flc.get(LimasConstants.GROUP).get("id").in(grouplist) : null;
    }

    /**
     * Gets the profile role predicate.
     *
     * @param cb the cb
     * @param flc the flc
     * @param profilerolelist the profilerolelist
     * @return the profile role predicate
     */
    public Predicate getProfileRolePredicate(final CriteriaBuilder cb, final Root<FloatingLicenseConfig> flc, Collection<Long> profilerolelist) {
        return !profilerolelist.isEmpty() ? flc.get(LimasConstants.PROFILE_ROLE).get("id").in(profilerolelist) : null;
    }

    /**
     * Gets the available for checkout predicate.
     *
     * @param cb the cb
     * @param flc the flc
     * @param reportFloatingLicenseConfig the report floating license config
     * @return the available for checkout predicate
     */
    public Predicate getAvailableForCheckoutPredicate(final CriteriaBuilder cb, final Root<FloatingLicenseConfig> flc,
        final ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) {
        return reportFloatingLicenseConfig.isAvailableForCheckout()
            ? cb.equal(flc.get(LimasConstants.AVAILABLE_FOR_CHECKOUT), reportFloatingLicenseConfig.isAvailableForCheckout())
            : null;
    }

    /**
     * Gets the super user predicate.
     *
     * @param cb the cb
     * @param flc the flc
     * @param superuserlist the superuserlist
     * @return the super user predicate
     */
    public Predicate getSuperUserPredicate(final CriteriaBuilder cb, final Root<FloatingLicenseConfig> flc, Collection<Long> superuserlist) {
        return !superuserlist.isEmpty() ? flc.get(LimasConstants.SYSTEM_USER).get("id").in(superuserlist) : null;
    }

    /**
     * Gets the modified date predicate.
     *
     * @param cb the cb
     * @param flc the flc
     * @param reportFloatingLicenseConfig the report floating license config
     * @return the modified date predicate
     */
    public Predicate getModifiedDatePredicate(final CriteriaBuilder cb, final Root<FloatingLicenseConfig> flc,
        final ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) {
        return reportFloatingLicenseConfig.getModifiedDate() != null
            ? cb.lessThanOrEqualTo(flc.get(LimasConstants.MODIFIED_DATE), reportFloatingLicenseConfig.getModifiedDate())
            : null;
    }

    /**
     * Gets the created date predicate.
     *
     * @param cb the cb
     * @param flc the flc
     * @param reportFloatingLicenseConfig the report floating license config
     * @return the created date predicate
     */
    public Predicate getCreatedDatePredicate(final CriteriaBuilder cb, final Root<FloatingLicenseConfig> flc,
        final ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) {
        return reportFloatingLicenseConfig.getCreatedDate() != null
            ? cb.lessThanOrEqualTo(flc.get(LimasConstants.CREATED_DATE), reportFloatingLicenseConfig.getCreatedDate())
            : null;
    }
    
    /**
     * Get profile list.
     *
     * @param reportFloatingLicenseConfig -{@link ReportFloatingLicenseConfigDto}
     * @return a list of profile
     */
    public List<Long> getProfilelist(ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) {
        if (reportFloatingLicenseConfig.getProductProfile() != null) {
            return reportFloatingLicenseConfig.getProductProfile().stream().map(ProductProfile::getId).collect(Collectors.toList());
        }
        return Collections.emptyList();
    }
    
    /**
     * Get Group list.
     *
     * @param reportFloatingLicenseConfig -{@link ReportFloatingLicenseConfigDto}
     * @return a list of group
     */
    public List<Long> getGrouplist(ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) {
        if (reportFloatingLicenseConfig.getGroup() != null) {
            return reportFloatingLicenseConfig.getGroup().stream().map(Group::getId).collect(Collectors.toList());
        }
        return Collections.emptyList();
    }
    
    /**
     * Get profile role list.
     *
     * @param reportFloatingLicenseConfig -{@link ReportFloatingLicenseConfigDto}
     * @return a profile Role list
     */
    public List<Long> getProfilerolelist(ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) {
        if (reportFloatingLicenseConfig.getProfileRole() != null) {
            return reportFloatingLicenseConfig.getProfileRole().stream().map(ProfileRole::getId).collect(Collectors.toList());
        }
        return Collections.emptyList();
    }
    
    /**
     * get superuser list.
     *
     * @param reportFloatingLicenseConfig -{@link ReportFloatingLicenseConfigDto}
     * @return a list of superuser
     */
    public List<Long> getSuperuserlist(ReportFloatingLicenseConfigDto reportFloatingLicenseConfig) {
        if (reportFloatingLicenseConfig.getSystemUser() != null) {
            return reportFloatingLicenseConfig.getSystemUser().stream().map(SystemUser::getId).collect(Collectors.toList());
        }
        return Collections.emptyList();
    }

}
