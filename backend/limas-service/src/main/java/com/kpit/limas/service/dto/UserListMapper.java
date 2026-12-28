package com.kpit.limas.service.dto;

import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.User;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;

/**
 * Maps a paginated list of {@link User} entities into a lightweight
 * {@link UserListDto} that avoids Hibernate lazy-proxy traversal during
 * Jackson serialization.
 */
public final class UserListMapper {

    private UserListMapper() {
    }

    /**
     * Converts a Spring {@link Page}&lt;User&gt; into a {@link UserListDto}
     * containing only the fields required by the User &amp; License Hub.
     *
     * @param page the paginated User entities
     * @return lightweight DTO page
     */
    public static UserListDto toDto(Page<User> page) {
        UserListDto dto = new UserListDto();
        dto.setContent(page.getContent().stream()
                .map(UserListMapper::toUserItem)
                .collect(Collectors.toList()));
        dto.setTotalElements(page.getTotalElements());
        dto.setTotalPages(page.getTotalPages());
        dto.setNumberOfElements(page.getNumberOfElements());
        dto.setSize(page.getSize());
        dto.setNumber(page.getNumber());
        dto.setFirst(page.isFirst());
        dto.setLast(page.isLast());
        dto.setEmpty(page.isEmpty());

        Sort sort = page.getSort();
        UserListDto.SortInfo sortInfo = new UserListDto.SortInfo();
        sortInfo.setSorted(sort.isSorted());
        sortInfo.setUnsorted(sort.isUnsorted());
        sortInfo.setEmpty(sort.isEmpty());
        dto.setSort(sortInfo);
        return dto;
    }

    static UserListDto.UserItem toUserItem(User user) {
        UserListDto.UserItem item = new UserListDto.UserItem();
        item.setId(user.getId());
        item.setFirstName(user.getFirstName());
        item.setLastName(user.getLastName());
        item.setEmail(user.getEmail());
        item.setEnabled(user.isEnabled());
        item.setCompany(user.getCompany());
        item.setContact(user.getContact());
        item.setLocal(user.getLocal());
        item.setDeliveryNote(user.getDeliveryNote());

        // Group – shallow: id, name, enabled, and children that are already loaded
        item.setGroup(toGroupRef(user.getGroup()));

        // Hardware IDs – already initialized via @BatchSize
        item.setHardwareIds(toHardwareIdRefs(user.getHardwareIds()));

        // GdprConsent – only the status string
        GdprConsent consent = user.getGdprConsent();
        if (consent != null && consent.getStatus() != null) {
            item.setGdprConsentStatus(consent.getStatus().name());
        }

        // Licenses – already initialized via @BatchSize; only scalar fields
        item.setLicenses(toLicenseRefs(user.getLicenses()));

        return item;
    }

    static UserListDto.GroupRef toGroupRef(Group group) {
        if (group == null) {
            return null;
        }
        UserListDto.GroupRef ref = new UserListDto.GroupRef();
        ref.setId(group.getId());
        ref.setName(group.getName());
        ref.setEnabled(group.isEnabled());

        Set<Group> children = group.getChildren();
        if (children != null && !children.isEmpty()) {
            ref.setChildren(children.stream()
                    .map(UserListMapper::toGroupRef)
                    .collect(Collectors.toSet()));
        }
        return ref;
    }

    static Set<UserListDto.HardwareIdRef> toHardwareIdRefs(Set<HardwareId> hardwareIds) {
        if (hardwareIds == null || hardwareIds.isEmpty()) {
            return Collections.emptySet();
        }
        Set<UserListDto.HardwareIdRef> refs = new HashSet<>(hardwareIds.size());
        for (HardwareId hw : hardwareIds) {
            UserListDto.HardwareIdRef ref = new UserListDto.HardwareIdRef();
            ref.setId(hw.getId());
            ref.setHardwareIdString(hw.getHardwareId());
            ref.setDetails(hw.getDetails());
            refs.add(ref);
        }
        return refs;
    }

    static Set<UserListDto.LicenseRef> toLicenseRefs(Set<License> licenses) {
        if (licenses == null || licenses.isEmpty()) {
            return Collections.emptySet();
        }
        Set<UserListDto.LicenseRef> refs = new HashSet<>(licenses.size());
        for (License lic : licenses) {
            UserListDto.LicenseRef ref = new UserListDto.LicenseRef();
            ref.setId(lic.getId());
            ref.setExpirationDate(lic.getExpirationDate());
            ref.setMaintenanceDate(lic.getMaintenanceDate());
            ref.setEnabled(lic.isEnabled());

            // HardwareId on License — shallow scalar
            if (lic.getHardwareId() != null) {
                UserListDto.HardwareIdRef hwRef = new UserListDto.HardwareIdRef();
                hwRef.setId(lic.getHardwareId().getId());
                hwRef.setHardwareIdString(lic.getHardwareId().getHardwareId());
                hwRef.setDetails(lic.getHardwareId().getDetails());
                ref.setHardwareId(hwRef);
            }

            // ProductProfile — only id and name (eager @ManyToOne, no lazy traversal)
            if (lic.getProductProfile() != null) {
                UserListDto.ProductProfileRef ppRef = new UserListDto.ProductProfileRef();
                ppRef.setId(lic.getProductProfile().getId());
                ppRef.setName(lic.getProductProfile().getName());
                ref.setProductProfile(ppRef);
            }

            // ProfileRole — only id and name (eager @ManyToOne, no lazy traversal)
            if (lic.getProfileRole() != null) {
                UserListDto.ProfileRoleRef prRef = new UserListDto.ProfileRoleRef();
                prRef.setId(lic.getProfileRole().getId());
                prRef.setName(lic.getProfileRole().getName());
                ref.setProfileRole(prRef);
            }

            // User back-reference — only id (eager @ManyToOne, no lazy traversal)
            if (lic.getUser() != null) {
                UserListDto.UserIdRef userRef = new UserListDto.UserIdRef();
                userRef.setId(lic.getUser().getId());
                ref.setUser(userRef);
            }

            refs.add(ref);
        }
        return refs;
    }
}