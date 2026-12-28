package com.kpit.limas.dto;

import java.util.Date;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * The Class ReportLicenseConfigQueryDto.
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class ReportLicenseConfigQueryDto {

    /** The group. */
    protected String group;
    
    /** The product profile. */
    protected String productProfile;
    
    /** The profile role. */
    protected String profileRole;
    
    /** The expiration date. */
    protected Date expirationDate;
    
    /** The maintenance date. */
    protected Date maintenanceDate;
    
    /** The modified date. */
    protected Date modifiedDate;
    
    /** The created date. */
    protected Date createdDate;
    
    /** The feature. */
    protected String feature;
    
    /** The feature version. */
    protected String featureVersion;
}

