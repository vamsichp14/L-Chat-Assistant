package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.CascadeType;
import org.hibernate.annotations.BatchSize;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.persistence.Version;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import javax.validation.constraints.NotBlank;

/**
 * The Class User.
 *
 * @author amodm1 LIMAS license user
 */

@Entity
@Table(name = "USER_LIMAS", indexes = { @Index(name = "user_index_email", columnList = "email"),
                                        @Index(name = "user_index_clientId", columnList = "clientId") }, 
                                            uniqueConstraints = { @UniqueConstraint(columnNames = { "email", "clientId" }, name = "UK_US_EM_CL_ID") })
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@SuppressWarnings({ "PMD.TooManyFields", "java:S107", "PMD.ExcessiveParameterList" })
public class User {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    public void setId(long id) {
        this.id = id;
    }

    /** The version time. */
    @Version
    private java.sql.Timestamp versionTime;

    /** The first name. */
    @NotBlank(message = "FirstName cannot be empty")
    @Column(nullable = false)
    private String firstName;

    /** The last name. */
    @NotBlank(message = "LastName cannot be empty")
    @Column(nullable = false)
    private String lastName;

    /** The email. */
    @NotBlank(message = "Email cannot be empty")
    @Column(nullable = false)
    private String email;

    /** The company. */
    @Column(nullable = false)
    private String company;

    /** The contact. */
    private String contact;

    /** The local. */
    private String local;

    /** The password. */
    @JsonIgnore
    @Column(nullable = true)
    private String password;

    /** The group. */
    @ManyToOne(optional = false)
    @JoinColumn(name = "GROUP_ID", referencedColumnName = "ID", foreignKey = @ForeignKey(name = "FK_U_GROUP_ID"))
    private Group group;

    /** The hardware ids. */
    @OneToMany(fetch = FetchType.LAZY, mappedBy = "user", cascade = CascadeType.ALL)
    @BatchSize(size = 20)
    private Set<HardwareId> hardwareIds = new HashSet<>();

    /** The licenses. */
    @OneToMany(fetch = FetchType.LAZY, mappedBy = "user", cascade = CascadeType.ALL)
    @BatchSize(size = 20)
    private Set<License> licenses = new HashSet<>();

    /** The enabled. */
    private boolean enabled = true;

    /** The client id. */
    @Column(nullable = false)
    private String clientId;

    /** The security token. */
    @OneToOne(cascade = CascadeType.ALL, mappedBy = "user", orphanRemoval = true)
    private SecurityToken securityToken;

    /** The gdpr consent. */
    @OneToOne(cascade = CascadeType.ALL, mappedBy = "user", orphanRemoval = true)
    private GdprConsent gdprConsent;

    /** The delivery note. */
    private String deliveryNote;

    private String uuid;

    /**
     * Instantiates a new user.
     */
    public User() {
    }

    /**
     * Instantiates a new user.
     *
     * @param firstName    the first name
     * @param lastName     the last name
     * @param email        the email
     * @param company      the company
     * @param contact      the contact
     * @param local        the local
     * @param password     the password
     * @param group        the group
     * @param hardwareIds  the hardware ids
     * @param licenses     the licenses
     * @param enabled      the enabled
     * @param deliveryNote the delivery note
     */
    public User(final String firstName, final String lastName, final String email, final String company, final String contact, final String local, final String password,
            final Group group, final Set<HardwareId> hardwareIds, final Set<License> licenses, final boolean enabled, final String deliveryNote) {
        super();
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.company = company;
        this.contact = contact;
        this.local = local;
        this.password = password;
        this.group = group;
        this.hardwareIds = hardwareIds;
        this.licenses = licenses;
        this.enabled = enabled;
        this.deliveryNote = deliveryNote;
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
     * Sets the first name.
     *
     * @param firstName the new first name
     */
    public void setFirstName(final String firstName) {
        this.firstName = firstName;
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
     * Sets the last name.
     *
     * @param lastName the new last name
     */
    public void setLastName(final String lastName) {
        this.lastName = lastName;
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
     * Sets the email.
     *
     * @param email the new email
     */
    public void setEmail(final String email) {
        this.email = email;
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
     * Sets the company.
     *
     * @param company the new company
     */
    public void setCompany(final String company) {
        this.company = company;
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
     * Sets the contact.
     *
     * @param contact the new contact
     */
    public void setContact(final String contact) {
        this.contact = contact;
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
     * Sets the local.
     *
     * @param local the new local
     */
    public void setLocal(final String local) {
        this.local = local;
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
     * Sets the password.
     *
     * @param password the new password
     */
    public void setPassword(final String password) {
        this.password = password;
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
    public void setGroup(final Group group) {
        this.group = group;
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
     * Sets the enabled.
     *
     * @param enabled the new enabled
     */
    public void setEnabled(final boolean enabled) {
        this.enabled = enabled;
    }

    /**
     * Gets the licenses.
     *
     * @return the licenses
     */
    public Set<License> getLicenses() {
        return (Set<License>) (null != licenses ? licenses : new HashSet<>());
    }

    /**
     * Sets the licenses.
     *
     * @param licenses the new licenses
     */
    public void setLicenses(final Set<License> licenses) {
        this.licenses = licenses;
    }

    /**
     * Gets the hardware ids.
     *
     * @return the hardware ids
     */
    public Set<HardwareId> getHardwareIds() {
        return (Set<HardwareId>) (null != hardwareIds ? hardwareIds : new HashSet<>());
    }

    /**
     * Sets the hardware ids.
     *
     * @param hardwareIds the new hardware ids
     */
    public void setHardwareIds(final Set<HardwareId> hardwareIds) {
        this.hardwareIds = hardwareIds;
    }

    /**
     * Convenience method when the user has only one hardware ID. NOTE This method
     * will remove all old hardware id's this is a simple setter which internally
     * creates a Set
     *
     * @param hardwareId the new hardware id
     */
    public void setHardwareId(final HardwareId hardwareId) {
        final Set<HardwareId> hardwareIdsTemp = new HashSet<>();
        hardwareIdsTemp.add(hardwareId);
        this.hardwareIds = hardwareIdsTemp;
    }

    /**
     * Convenience method when the user has only one License. NOTE This method will
     * remove all old licenses. This is a simple setter which internally creates a
     * Set
     *
     * @param license the new license
     */
    public void setLicense(final License license) {
        final Set<License> licenseSet = new HashSet<>();
        licenseSet.add(license);
        this.licenses = licenseSet;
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
     * Sets the client id.
     *
     * @param clientId the new client id
     */
    public void setClientId(final String clientId) {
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
     * Gets the security token.
     *
     * @return the security token
     */
    public SecurityToken getSecurityToken() {
        return securityToken;
    }

    /**
     * Sets the security token.
     *
     * @param securityToken the new security token
     */
    public void setSecurityToken(final SecurityToken securityToken) {
        this.securityToken = securityToken;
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
     * Sets the gdpr consent.
     *
     * @param gdprConsent the new gdpr consent
     */
    public void setGdprConsent(final GdprConsent gdprConsent) {
        this.gdprConsent = gdprConsent;
    }

    /**
     * Gets the delivery note.
     *
     * @return the delivery note
     */
    public String getDeliveryNote() {
        return deliveryNote;
    }

    /**
     * Sets the delivery note.
     *
     * @param deliveryNote the new delivery note
     */
    public void setDeliveryNote(final String deliveryNote) {
        this.deliveryNote = deliveryNote;
    }

    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }

}
