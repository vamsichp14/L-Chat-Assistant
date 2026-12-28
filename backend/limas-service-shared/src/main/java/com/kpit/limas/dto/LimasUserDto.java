package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.SecurityToken;
import jakarta.validation.constraints.NotBlank;
import java.util.HashSet;
import java.util.Set;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * UserDto will provide mechanism of DTO for USER.
 *
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class LimasUserDto {
    

    /** The enabled. */
    private static final boolean ENABLED = true;
    
    /** The id. */
    private long id;

    /** The version time. */
    private java.sql.Timestamp versionTime;

    /** The first name. */
    @NotBlank(message = "FirstName cannot be empty")
    private String firstName;

    /** The last name. */
    @NotBlank(message = "LastName cannot be empty")
    private String lastName;

    /** The email. */
    @NotBlank(message = "Email cannot be empty")
    private String email;

    /** The company. */
    private String company;

    /** The contact. */
    private String contact;

    /** The local. */
    private String local;

    /** The password. */
    private String password;

    /** The group. */
    private Group group;

    /** The hardware ids. */
    private final Set<HardwareId> hardwareIds = new HashSet<>();

    /** The licenses. */
    private final Set<License> licenses = new HashSet<>();

    /** The client id. */
    private String clientId;

    /** The security token. */
    private SecurityToken securityToken;

    /** The gdpr consent. */
    private GdprConsent gdprConsent;

    /** The delivery note. */
    private String deliveryNote;
}
