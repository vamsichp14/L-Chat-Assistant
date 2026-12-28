package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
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
 * LicenseRequest class will provide request.
 *
 */
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(indexes = { @Index(name = "lr_req_index_id", columnList = "id", unique = true) })
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
@SuppressWarnings("PMD.TooManyFields")
public class LicenseRequest {

    public long getId() {
        return id;
    }
    
    public String getUserName() {
        return userName;
    }
    
    public String getPassword() {
        return password;
    }
    
    public Date getReceivedOn() {
        return receivedOn;
    }

    public String getFirstName() {
        return firstName;
    }
    
    public String getLastName() {
        return lastName;
    }
    
    public String getEmail() {
        return email;
    }
    
    public String getContact() {
        return contact;
    }
    
    public String getCompany() {
        return company;
    }
    
    public String getLocal() {
        return local;
    }
    
    public String getFeatureName() {
        return featureName;
    }
    
    public String getHardwareId() {
        return hardwareId;
    }
    
    public Date getProcessedOn() {
        return processedOn;
    }
    
    public String getFeatureVersion() {
        return featureVersion;
    }
    
    public SystemUser getSystemUser() {
        return systemUser;
    }
    
    public GdprConsentStatus getGdprConsentStatus() {
        return gdprConsentStatus;
    }
    
    public String getOtherRequestComments() {
        return otherRequestComments;
    }
    
    public String getOrderNumber() {
        return orderNumber;
    }
    
    public int getReasonofRequest() {
        return reasonofRequest;
    }

    public void setId(long id) {
        this.id = id;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public void setPassword(String password) {
        this.password = password;
    }
    
    public void setReceivedOn(Date receivedOn) {
        this.receivedOn = receivedOn;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }
   
    public void setLastName(String lastName) {
        this.lastName = lastName;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }

    public void setCompany(String company) {
        this.company = company;
    }
    
    public void setContact(String contact) {
        this.contact = contact;
    }

    public void setLocal(String local) {
        this.local = local;
    }

    public void setHardwareId(String hardwareId) {
        this.hardwareId = hardwareId;
    }

    public void setFeatureName(String featureName) {
        this.featureName = featureName;
    }

    public void setFeatureVersion(String featureVersion) {
        this.featureVersion = featureVersion;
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

    public void setReasonofRequest(int reasonofRequest) {
        this.reasonofRequest = reasonofRequest;
    }

    public void setOrderNumber(String orderNumber) {
        this.orderNumber = orderNumber;
    }

    public void setOtherRequestComments(String otherRequestComments) {
        this.otherRequestComments = otherRequestComments;
    }

    public void setGdprConsentStatus(GdprConsentStatus gdprConsentStatus) {
        this.gdprConsentStatus = gdprConsentStatus;
    }

    public void setSystemUser(SystemUser systemUser) {
        this.systemUser = systemUser;
    }

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The user name. */
    private String userName;

    /** The password. */
    @NotBlank(message = "Password cannot be empty")
    private String password;

    /** The received on. */
    @DateTimeFormat(iso = ISO.DATE_TIME)
    private Date receivedOn;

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

    /** The hardware id. */
    @NotBlank(message = "HardwareId cannot be empty")
    private String hardwareId;

    /** The feature name. */
    @NotBlank(message = "FeatureName cannot be empty")
    private String featureName;

    /** The feature version. */
    @NotBlank(message = "FeatureVersion cannot be empty")
    private String featureVersion;

    /** The processed on. */
    @DateTimeFormat(iso = ISO.DATE_TIME)
    private Date processedOn;
    
    /** The local. */
    private String local;

    /** The enabled. */
    private boolean enabled;

    /** The reasonof request. */
    private int reasonofRequest;

    /** The order number. */
    private String orderNumber;

    /** The other request comments. */
    private String otherRequestComments;

    /** The gdpr consent status. */
    @Enumerated(EnumType.ORDINAL)
    private GdprConsentStatus gdprConsentStatus;

    /** The system user. */
    @ManyToOne
    @JoinColumn(name = "SYSTEM_USER_ID", foreignKey = @ForeignKey(name = "FK_LI_SYSTEM_USER"))
    private SystemUser systemUser;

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
