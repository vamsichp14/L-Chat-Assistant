package com.kpit.limas.service.helper;

import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Component;

/**
 * The Class LimasServiceUtils.
 */
@Component
public class LimasServiceUtils {
    /**
     * Prepare licenses headers for export.
     *
     * @return the list
     */
    public List<String> prepareLicensesHeadersForExport() {
        final List<String> licenseHeaders = new ArrayList<>();
        licenseHeaders.add(LimasConstants.GROUP);
        licenseHeaders.add(LimasConstants.PRODUCT_PROFILE);
        licenseHeaders.add(LimasConstants.PROFILE_ROLE);
        licenseHeaders.add(LimasConstants.EXPIRATION_DATE);
        licenseHeaders.add(LimasConstants.MAINTENANCE_DATE);
        licenseHeaders.add(LimasConstants.MODIFIED_DATE);
        licenseHeaders.add(LimasConstants.CREATED_DATE);
        licenseHeaders.add(LimasConstants.DELETION_DATE);
        licenseHeaders.add(LimasConstants.EMAIL);
        licenseHeaders.add(LimasConstants.HARDWARE_ID);
        licenseHeaders.add(LimasConstants.CONTACT);
        return licenseHeaders;
    }
    
    /**
     * sets the headers for excel export.
     *
     * @return configHeaders
     */
    public List<String> prepareConfigsHeadersForExport() {
        final List<String> configHeaders = new ArrayList<>();
        configHeaders.add(LimasConstants.GROUP);
        configHeaders.add(LimasConstants.PRODUCT_PROFILE);
        configHeaders.add(LimasConstants.PROFILE_ROLE);
        configHeaders.add(LimasConstants.EXPIRATION_DATE);
        configHeaders.add(LimasConstants.MAINTENANCE_DATE);
        configHeaders.add(LimasConstants.SYSTEM_USER);
        configHeaders.add(LimasConstants.DELETED_BY);
        configHeaders.add(LimasConstants.MODIFIED_DATE);
        configHeaders.add(LimasConstants.CREATED_DATE);
        configHeaders.add(LimasConstants.NUMBER_OF_OCCUPIED_LICENSES);
        configHeaders.add(LimasConstants.AVAILABLE_FOR_CHECKOUT);
        return configHeaders;
    }

    /**
     * Sets properties which need to be excluded in export.
     *
     * @return the excluded props
     */
    public List<String> getExcludedProps() {
        List<String> excludedProps = new ArrayList<>();
        excludedProps.add(LimasConstants.FEATURE);
        excludedProps.add(LimasConstants.FEATURE_VERSION);
        return excludedProps;
    }


}
