package com.kpit.limas.dto;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.LimasUserDao;
import java.util.Collection;


/**
 * The Class UserDto.
 */
@SuppressWarnings({ "java:S107", "PMD.ExcessiveParameterList" })
public class UserDto extends LimasUserDao {

    /** The id. */
    private long id;
    
    /** The group. */
    private Group group;

    /** The hardware ids. */
    private Collection<HardwareId> hardwareIds;

    /** The license. */
    private Collection<License> license;

    /**
     * Instantiates a new user dto.
     */
    public UserDto() {

    }

    /**
     * Instantiates a new user dto.
     *
     * @param userName the user name
     * @param firstName the first name
     * @param lastName the last name
     * @param email the email
     * @param company the company
     * @param contact the contact
     * @param local the local
     * @param password the password
     * @param group the group
     * @param hardwareIds the hardware ids
     * @param license the license
     * @param enabled the enabled
     */
    public UserDto(final String userName, final String firstName, final String lastName, final String email,
            final String company, final String contact, final String local, final String password, final Group group,
            final Collection<HardwareId> hardwareIds, final Collection<License> license, final boolean enabled) {
        super();
        this.setUserName(userName);
        this.setFirstName(firstName);
        this.setLastName(lastName);
        this.setEmail(email);
        this.setCompany(company);
        this.setContact(contact);
        this.setLocal(local);
        this.setPassword(password);
        this.group = group;
        this.hardwareIds = hardwareIds;
        this.license = license;
        this.setEnabled(enabled);
    }

    /**
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }

    /**
     * Sets the id.
     *
     * @param id the new id
     */
    public void setId(long id) {
        this.id = id;
    }
    
    /**
     * Gets the group.
     *
     * @return the group
     */
    public Group getGroup() {
        return group;
    }

    /**
     * Sets the group.
     *
     * @param group the new group
     */
    public void setGroup(Group group) {
        this.group = group;
    }

    /**
     * Gets the hardware ids.
     *
     * @return the hardware ids
     */
    public Collection<HardwareId> getHardwareIds() {
        return hardwareIds;
    }

    /**
     * Sets the hardware ids.
     *
     * @param hardwareIds the new hardware ids
     */
    public void setHardwareIds(Collection<HardwareId> hardwareIds) {
        this.hardwareIds = hardwareIds;
    }

    /**
     * Gets the license.
     *
     * @return the license
     */
    public Collection<License> getLicense() {
        return license;
    }

    /**
     * Sets the license.
     *
     * @param license the new license
     */
    public void setLicense(Collection<License> license) {
        this.license = license;
    }
}
