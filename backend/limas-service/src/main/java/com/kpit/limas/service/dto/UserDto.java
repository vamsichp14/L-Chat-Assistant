package com.kpit.limas.service.dto;

import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.SecurityToken;
import jakarta.persistence.PrePersist;
import java.util.Set;
import java.util.UUID;
import lombok.NoArgsConstructor;
import lombok.ToString;

/**
 * The Class User.
 *
 * @author amodm1 LIMAS license user
 */
@NoArgsConstructor
@ToString
@SuppressWarnings({ "PMD.TooManyFields", "java:S107", "PMD.ExcessiveParameterList" })
public class UserDto {

    /** The id. */
    private long id;

    /** The version time. */
    private java.sql.Timestamp versionTime;

    /** The first name. */
    private String firstName;

    /** The last name. */
    private String lastName;

    /** The email. */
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
    private Set<HardwareId> hardwareIds;

    /** The licenses. */
    private Set<License> licenses;

    /** The enabled. */
    private boolean enabled = true;

    /** The client id. */
    private String clientId;

    /** The security token. */
    private SecurityToken securityToken;

    /** The gdpr consent. */
    private GdprConsent gdprConsent;

    /** The delivery note. */
    private String deliveryNote;

    private String uuid;

    /**
     * Instantiates a new user dto.
     *
     * @param fstName           the fst name
     * @param lstName           the lst name
     * @param mail              the mail
     * @param companyName       the company name
     * @param contactNo         the contact no
     * @param localValue        the local value
     * @param passwordValue     the password value
     * @param groupName         the group name
     * @param hardwareIdsValue  the hardware ids value
     * @param license           the license
     * @param enable            the enable
     * @param deliveryNoteValue the delivery note value
     */
    public UserDto(final long id, final String fstName, final String lstName, final String mail,
            final String companyName, final String contactNo, final String localValue, final String passwordValue,
            final Group groupName, final Set<HardwareId> hardwareIdsValue, final Set<License> license,
            final boolean enable, final String deliveryNoteValue, final SecurityToken securityToken,
            final java.sql.Timestamp versionTime, final GdprConsent gdprConsent, final String clientId) {
        super();
        this.id = id;
        this.firstName = fstName;
        this.lastName = lstName;
        this.email = mail;
        this.company = companyName;
        this.contact = contactNo;
        this.local = localValue;
        this.password = passwordValue;
        this.group = groupName;
        this.hardwareIds = hardwareIdsValue;
        this.licenses = license;
        this.enabled = enable;
        this.deliveryNote = deliveryNoteValue;
        this.securityToken = securityToken;
        this.versionTime = versionTime;
        this.gdprConsent = gdprConsent;
        this.clientId = clientId;
    }

    /**
     * Pre persist.
     */
    @PrePersist
    public void prePersist() {
        // We set default value in case if the value is not set yet.
        if (this.clientId == null) {
            this.clientId = "";
        }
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
     * Sets the version time.
     *
     * @param versionTime the new version time
     */
    public void setVersionTime(java.sql.Timestamp versionTime) {
        this.versionTime = versionTime;
    }

    /**
     * Sets the first name.
     *
     * @param firstName the new first name
     */
    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    /**
     * Sets the email.
     *
     * @param email the new email
     */
    public void setEmail(String email) {
        this.email = email;
    }

    /**
     * Sets the last name.
     *
     * @param lastName the new last name
     */
    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    /**
     * Sets the company.
     *
     * @param company the new company
     */
    public void setCompany(String company) {
        this.company = company;
    }

    /**
     * Sets the local.
     *
     * @param local the new local
     */
    public void setLocal(String local) {
        this.local = local;
    }

    /**
     * Sets the contact.
     *
     * @param contact the new contact
     */
    public void setContact(String contact) {
        this.contact = contact;
    }


    /**
     * Sets the password.
     *
     * @param password the new password
     */
    public void setPassword(String password) {
        this.password = password;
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
     * Sets the enabled.
     *
     * @param enabled the new enabled
     */
    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    /**
     * Sets the client id.
     *
     * @param clientId the new client id
     */
    public void setClientId(String clientId) {
        this.clientId = clientId;
    }

    /**
     * Sets the security token.
     *
     * @param securityToken the new security token
     */
    public void setSecurityToken(SecurityToken securityToken) {
        this.securityToken = securityToken;
    }

    /**
     * Sets the gdpr consent.
     *
     * @param gdprConsent the new gdpr consent
     */
    public void setGdprConsent(GdprConsent gdprConsent) {
        this.gdprConsent = gdprConsent;
    }

    /**
     * Sets the delivery note.
     *
     * @param deliveryNote the new delivery note
     */
    public void setDeliveryNote(String deliveryNote) {
        this.deliveryNote = deliveryNote;
    }

    /**
     * Gets the hardware ids.
     *
     * @return the hardware ids
     */
    public Set<HardwareId> getHardwareIds() {
        return hardwareIds;
    }

    /**
     * Gets the licenses.
     *
     * @return the licenses
     */
    public Set<License> getLicenses() {
        return licenses;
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
     * Gets the version time.
     *
     * @return the version time
     */
    public java.sql.Timestamp getVersionTime() {
        return versionTime;
    }

    /**
     * Gets the first name.
     *
     * @return the first name
     */
    public String getFirstName() {
        return firstName;
    }

    /**
     * Gets the company.
     *
     * @return the company
     */
    public String getCompany() {
        return company;
    }

    /**
     * Gets the last name.
     *
     * @return the last name
     */
    public String getLastName() {
        return lastName;
    }

    /**
     * Gets the email.
     *
     * @return the email
     */
    public String getEmail() {
        return email;
    }

    /**
     * Gets the local.
     *
     * @return the local
     */
    public String getLocal() {
        return local;
    }

    /**
     * Gets the contact.
     *
     * @return the contact
     */
    public String getContact() {
        return contact;
    }


    /**
     * Gets the password.
     *
     * @return the password
     */
    public String getPassword() {
        return password;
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
     * Checks if is enabled.
     *
     * @return true, if is enabled
     */
    public boolean isEnabled() {
        return enabled;
    }

    /**
     * Gets the client id.
     *
     * @return the client id
     */
    public String getClientId() {
        return clientId;
    }

    /**
     * Gets the security token.
     *
     * @return the security token
     */
    public SecurityToken getSecurityToken() {
        return securityToken;
    }

    /**
     * Gets the gdpr consent.
     *
     * @return the gdpr consent
     */
    public GdprConsent getGdprConsent() {
        return gdprConsent;
    }

    /**
     * Gets the delivery note.
     *
     * @return the delivery note
     */
    public String getDeliveryNote() {
        return deliveryNote;
    }

    public void setHardwareIds(Set<HardwareId> hardwareIds) {
        this.hardwareIds = hardwareIds;
    }

    public void setLicenses(Set<License> licenses) {
        this.licenses = licenses;
    }

    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }
}
