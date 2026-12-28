package com.kpit.limas.dao.entity;

import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import java.util.Date;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.format.annotation.DateTimeFormat.ISO;

/**
 * will provide DTO mechanism for LicenceRequest.
 *
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@SuppressWarnings({ "PMD.TooManyFields", "PMD.InconsistentNaming", })
@SuppressFBWarnings(value = "NM_CONFUSING", justification = "Method names are intentionally similar for API consistency")
public class LicenceRequestDto {

    public Date getReceivedOn() {
        return receivedOn;
    }

    public String getUserName() {
        return userName;
    }

    public String getPassword() {
        return password;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }


    @SuppressWarnings("squid:S100")
    public String getEmail() {
        return email;
    }

    public String getCompany() {
        return company;
    }

    public String getContact() {
        return contact;
    }
    
    public long getId() {
        return id;
    }
    
    public String getHardwareId() {
        return hardwareId;
    }
    
    public String getLocal() {
        return local;
    }
    
    public int getReasonofRequest() {
        return reasonofRequest;
    }

    public String getOrderNumber() {
        return orderNumber;
    }
    
    public String getFeatureName() {
        return featureName;
    }
    
    public String getFeatureVersion() {
        return featureVersion;
    }
    
    public GdprConsentStatus getGdprConsentStatus() {
        return gdprConsentStatus;
    }

    public void setCompany(String company) {
        this.company = company;
    }
    
    public void setLocal(String local) {
        this.local = local;
    }

    public void setHardwareId(String hardwareId) {
        this.hardwareId = hardwareId;
    }

    public void setFeatureVersion(String featureVersion) {
        this.featureVersion = featureVersion;
    }
    
    public void setId(long id) {
        this.id = id;
    }

    public void setOrderNumber(String orderNumber) {
        this.orderNumber = orderNumber;
    }
    
    public void setGdprConsentStatus(GdprConsentStatus gdprConsentStatus) {
        this.gdprConsentStatus = gdprConsentStatus;
    }

    public String getOtherRequestComments() {
        return otherRequestComments;
    }

    public Date getProcessedOn() {
        return processedOn;
    }

    public void setProcessedOn(Date processedOn) {
        this.processedOn = processedOn;
    }
    
    public void setReasonofRequest(int reasonofRequest) {
        this.reasonofRequest = reasonofRequest;
    }
    
    public void setFeatureName(String featureName) {
        this.featureName = featureName;
    }
    
    public void setContact(String contact) {
        this.contact = contact;
    }


    @SuppressWarnings("squid:S100")
    public void setEmail(String email) {
        this.email = email;
    }
    
    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }
    
    public void setReceivedOn(Date receivedOn) {
        this.receivedOn = receivedOn;
    }
    
    public void setUserName(String userName) {
        this.userName = userName;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }
    
    public void setOtherRequestComments(String otherRequestComments) {
        this.otherRequestComments = otherRequestComments;
    }
    
    public void setSystemUserDto(SystemUserDto systemUserDto) {
        this.systemUserDto = systemUserDto;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }
    
    public SystemUserDto getSystemUserDto() {
        return systemUserDto;
    }

    /** The id. */
    private long id;

    /** The received on. */
    @DateTimeFormat(iso = ISO.DATE_TIME)
    private Date receivedOn;

    /** The user name. */
    private String userName;

    /** The password. */
    @NotBlank(message = "Password cannot be empty")
    private String password;

    /** The first name. */
    @NotBlank(message = "FirstName cannot be empty")
    private String firstName;

    /** The last name. */
    @NotBlank(message = "LastName cannot be empty")
    private String lastName;

    /** The email. */
    @NotBlank(message = "Email cannot be empty")
    @Pattern(regexp = "^[a-zA-Z0-9+_.-]+@[a-zA-Z0-9.-]+$")
    private String email;

    /** The company. */
    private String company;

    /** The contact. */
    private String contact;

    /** The local. */
    private String local;

    /** The hardware id. */
    @NotBlank(message = "HardwareId cannot be empty")
    private String hardwareId;

    /** The feature name. */
    @NotBlank(message = "FeatureName cannot be empty")
    private String featureName;

    /** The feature version. */
    @NotBlank(message = "FeatureVersion cannot be empty")
    private String featureVersion;

    /** The reasonof request. */
    private int reasonofRequest;

    /** The order number. */
    private String orderNumber;

    /** The other request comments. */
    private String otherRequestComments;

    /** The system user. */
    private SystemUserDto systemUserDto;

    /** The processed on. */
    @DateTimeFormat(iso = ISO.DATE_TIME)
    private Date processedOn;

    /** The enabled. */
    private boolean enabled;

    /** The gdpr consent status. */
    private GdprConsentStatus gdprConsentStatus;
}
