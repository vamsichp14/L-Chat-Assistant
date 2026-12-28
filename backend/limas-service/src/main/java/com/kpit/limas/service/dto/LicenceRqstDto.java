package com.kpit.limas.service.dto;

import com.kpit.limas.dao.entity.GdprConsentStatus;
import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dto.SystemUserDto;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import jakarta.persistence.PrePersist;
import java.util.Date;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * LicenceRequestDto will provide mechanism for DTO.
 *
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@SuppressWarnings({ "PMD.TooManyFields" })
@SuppressFBWarnings(value = "NM_CONFUSING", justification = "Method names are intentionally similar for API consistency")
public class LicenceRqstDto {
    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public Date getReceivedOn() {
        return receivedOn;
    }

    public void setReceivedOn(Date receivedOn) {
        this.receivedOn = receivedOn;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getCompany() {
        return company;
    }

    public void setCompany(String company) {
        this.company = company;
    }

    public String getContact() {
        return contact;
    }

    public void setContact(String contact) {
        this.contact = contact;
    }

    public String getLocal() {
        return local;
    }

    public void setLocal(String local) {
        this.local = local;
    }

    public String getHardwareId() {
        return hardwareId;
    }

    public void setHardwareId(String hardwareId) {
        this.hardwareId = hardwareId;
    }

    public String getFeatureName() {
        return featureName;
    }

    public void setFeatureName(String featureName) {
        this.featureName = featureName;
    }

    public String getFeatureVersion() {
        return featureVersion;
    }

    public void setFeatureVersion(String featureVersion) {
        this.featureVersion = featureVersion;
    }

    public int getReasonofRequest() {
        return reasonofRequest;
    }

    public void setReasonofRequest(int reasonofRequest) {
        this.reasonofRequest = reasonofRequest;
    }

    public String getOrderNumber() {
        return orderNumber;
    }

    public void setOrderNumber(String orderNumber) {
        this.orderNumber = orderNumber;
    }

    public String getOtherRequestComments() {
        return otherRequestComments;
    }

    public void setOtherRequestComments(String otherRequestComments) {
        this.otherRequestComments = otherRequestComments;
    }

    public SystemUser getSystemUser() {
        return systemUser;
    }

    public void setSystemUser(SystemUser systemUser) {
        this.systemUser = systemUser;
    }

    public Date getProcessedOn() {
        return processedOn;
    }

    public void setProcessedOn(Date processedOn) {
        this.processedOn = processedOn;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public GdprConsentStatus getGdprConsentStatus() {
        return gdprConsentStatus;
    }

    public void setGdprConsentStatus(GdprConsentStatus gdprConsentStatus) {
        this.gdprConsentStatus = gdprConsentStatus;
    }

    public SystemUserDto getSystemUserDto() {
        return systemUserDto;
    }

    public void setSystemUserDto(SystemUserDto systemUserDto) {
        this.systemUserDto = systemUserDto;
    }

    /** The id. */
    private long id;

    /** The received on. */
    private Date receivedOn;

    /** The user name. */
    private String userName;

    /** The password. */
    private String password;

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

    /** The hardware id. */
    private String hardwareId;

    /** The feature name. */
    private String featureName;

    /** The feature version. */
    private String featureVersion;

    /** The reasonof request. */
    private int reasonofRequest;

    /** The order number. */
    private String orderNumber;

    /** The other request comments. */
    private String otherRequestComments;

    /** The system user. */
    private SystemUser systemUser;

    /** The processed on. */
    private Date processedOn;

    /** The enabled. */
    private boolean enabled;

    /** The gdpr consent status. */
    private GdprConsentStatus gdprConsentStatus;
    
    /** The system user. */
    private SystemUserDto systemUserDto;

    /**
     * Pre persist.
     */
    @PrePersist
    public void prePersist() {
        // We set default value in case if the value is not set yet.
        if (this.gdprConsentStatus == null) {
            this.gdprConsentStatus = GdprConsentStatus.PENDING;
        }
    }


 
}
