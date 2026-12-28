package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.Customer;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.SystemUser;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;



/**
 * Instantiates a new standard license config dto.
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class StandardLicenseConfigDto {

    /** The customer. */
    private Customer customer;

    /** The product profile. */
    private ProductProfile productProfile;

    /** The profile role. */
    private ProfileRole profileRole;

    /** The system user. */
    private SystemUser systemUser;

}
