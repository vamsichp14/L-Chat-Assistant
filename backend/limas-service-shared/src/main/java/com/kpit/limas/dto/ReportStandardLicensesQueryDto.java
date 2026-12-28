package com.kpit.limas.dto;

import java.util.Date;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * The Class ReportStandardLicensesQueryDTO.
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class ReportStandardLicensesQueryDto extends ReportLicenseConfigQueryDto {
    
    /** The deleted on. */
    private Date deletedOn;
    
    /** The email. */
    private String email;
    
    /** The hardware id. */
    private String hardwareId;
    
    /** The contact. */
    private String contact;
}
