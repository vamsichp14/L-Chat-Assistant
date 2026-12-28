package com.kpit.limas.service.dto;

import com.kpit.limas.dao.entity.StandardLicenseConfig;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Maps {@link StandardLicenseConfig} entities into lightweight
 * {@link StandardLicenseConfigListDto} objects, avoiding Hibernate
 * lazy-proxy traversal during Jackson serialization.
 */
public final class StandardLicenseConfigListMapper {

    private StandardLicenseConfigListMapper() {
    }

    public static List<StandardLicenseConfigListDto> toDtoList(List<StandardLicenseConfig> configs) {
        return configs.stream()
                .map(StandardLicenseConfigListMapper::toDto)
                .collect(Collectors.toList());
    }

    static StandardLicenseConfigListDto toDto(StandardLicenseConfig config) {
        StandardLicenseConfigListDto dto = new StandardLicenseConfigListDto();
        dto.setId(config.getId());
        dto.setVersionId(config.getVersionId());
        dto.setEnabled(config.isEnabled());
        dto.setExpirationDate(config.getExpirationDate());
        dto.setMaintenanceDate(config.getMaintenanceDate());
        dto.setCreatedDate(config.getCreatedDate());
        dto.setModifiedDate(config.getModifiedDate());
        dto.setNumberOfLicenses(config.getNumberOfLicenses());
        dto.setNumberOfOccupiedLicenses(config.getNumberOfOccupiedLicenses());
        dto.setIsCustomerConfig(config.getIsCustomerConfig());

        if (config.getProductProfile() != null) {
            StandardLicenseConfigListDto.ProductProfileRef ppRef =
                    new StandardLicenseConfigListDto.ProductProfileRef();
            ppRef.setId(config.getProductProfile().getId());
            ppRef.setName(config.getProductProfile().getName());
            dto.setProductProfile(ppRef);
        }

        if (config.getProfileRole() != null) {
            StandardLicenseConfigListDto.ProfileRoleRef prRef =
                    new StandardLicenseConfigListDto.ProfileRoleRef();
            prRef.setId(config.getProfileRole().getId());
            prRef.setName(config.getProfileRole().getName());
            prRef.setValue(config.getProfileRole().getValue());
            dto.setProfileRole(prRef);
        }

        return dto;
    }
}