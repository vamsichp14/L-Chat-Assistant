package com.kpit.limas.service.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;
import java.util.Set;

/**
 * Lightweight paginated response DTO for GET /limas/api/users/f.
 * Contains only the fields required by User &amp; License Hub, avoiding
 * Hibernate lazy-proxy traversal during Jackson serialization.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserListDto {

    private List<UserItem> content;
    private long totalElements;
    private int totalPages;
    private int numberOfElements;
    private int size;
    private int number;
    private boolean first;
    private boolean last;
    private boolean empty;
    private SortInfo sort;

    public List<UserItem> getContent() { return content; }
    public void setContent(List<UserItem> content) { this.content = content; }

    public long getTotalElements() { return totalElements; }
    public void setTotalElements(long totalElements) { this.totalElements = totalElements; }

    public int getTotalPages() { return totalPages; }
    public void setTotalPages(int totalPages) { this.totalPages = totalPages; }

    public int getNumberOfElements() { return numberOfElements; }
    public void setNumberOfElements(int numberOfElements) { this.numberOfElements = numberOfElements; }

    public int getSize() { return size; }
    public void setSize(int size) { this.size = size; }

    public int getNumber() { return number; }
    public void setNumber(int number) { this.number = number; }

    public boolean isFirst() { return first; }
    public void setFirst(boolean first) { this.first = first; }

    public boolean isLast() { return last; }
    public void setLast(boolean last) { this.last = last; }

    public boolean isEmpty() { return empty; }
    public void setEmpty(boolean empty) { this.empty = empty; }

    public SortInfo getSort() { return sort; }
    public void setSort(SortInfo sort) { this.sort = sort; }

    // ---- nested DTOs -------------------------------------------------

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class UserItem {
        private long id;
        private String firstName;
        private String lastName;
        private String email;
        private boolean enabled;
        private String company;
        private String contact;
        private String local;
        private String deliveryNote;
        private GroupRef group;
        private Set<HardwareIdRef> hardwareIds;
        private String gdprConsentStatus;
        private Set<LicenseRef> licenses;

        public long getId() { return id; }
        public void setId(long id) { this.id = id; }

        public String getFirstName() { return firstName; }
        public void setFirstName(String firstName) { this.firstName = firstName; }

        public String getLastName() { return lastName; }
        public void setLastName(String lastName) { this.lastName = lastName; }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }

        public String getCompany() { return company; }
        public void setCompany(String company) { this.company = company; }

        public String getContact() { return contact; }
        public void setContact(String contact) { this.contact = contact; }

        public String getLocal() { return local; }
        public void setLocal(String local) { this.local = local; }

        public String getDeliveryNote() { return deliveryNote; }
        public void setDeliveryNote(String deliveryNote) { this.deliveryNote = deliveryNote; }

        public GroupRef getGroup() { return group; }
        public void setGroup(GroupRef group) { this.group = group; }

        public Set<HardwareIdRef> getHardwareIds() { return hardwareIds; }
        public void setHardwareIds(Set<HardwareIdRef> hardwareIds) { this.hardwareIds = hardwareIds; }

        public String getGdprConsentStatus() { return gdprConsentStatus; }
        public void setGdprConsentStatus(String gdprConsentStatus) { this.gdprConsentStatus = gdprConsentStatus; }

        public Set<LicenseRef> getLicenses() { return licenses; }
        public void setLicenses(Set<LicenseRef> licenses) { this.licenses = licenses; }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class GroupRef {
        private long id;
        private String name;
        private boolean enabled;
        private Set<GroupRef> children;

        public long getId() { return id; }
        public void setId(long id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }

        public Set<GroupRef> getChildren() { return children; }
        public void setChildren(Set<GroupRef> children) { this.children = children; }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class HardwareIdRef {
        private long id;
        private String hardwareIdString;
        private String details;

        public long getId() { return id; }
        public void setId(long id) { this.id = id; }

        public String getHardwareIdString() { return hardwareIdString; }
        public void setHardwareIdString(String hardwareIdString) { this.hardwareIdString = hardwareIdString; }

        public String getDetails() { return details; }
        public void setDetails(String details) { this.details = details; }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class LicenseRef {
        private long id;
        private java.util.Date expirationDate;
        private java.util.Date maintenanceDate;
        private boolean enabled;
        private HardwareIdRef hardwareId;
        private ProductProfileRef productProfile;
        private ProfileRoleRef profileRole;
        private UserIdRef user;

        public long getId() { return id; }
        public void setId(long id) { this.id = id; }

        public java.util.Date getExpirationDate() { return expirationDate; }
        public void setExpirationDate(java.util.Date expirationDate) { this.expirationDate = expirationDate; }

        public java.util.Date getMaintenanceDate() { return maintenanceDate; }
        public void setMaintenanceDate(java.util.Date maintenanceDate) { this.maintenanceDate = maintenanceDate; }

        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }

        public HardwareIdRef getHardwareId() { return hardwareId; }
        public void setHardwareId(HardwareIdRef hardwareId) { this.hardwareId = hardwareId; }

        public ProductProfileRef getProductProfile() { return productProfile; }
        public void setProductProfile(ProductProfileRef productProfile) { this.productProfile = productProfile; }

        public ProfileRoleRef getProfileRole() { return profileRole; }
        public void setProfileRole(ProfileRoleRef profileRole) { this.profileRole = profileRole; }

        public UserIdRef getUser() { return user; }
        public void setUser(UserIdRef user) { this.user = user; }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class UserIdRef {
        private long id;

        public long getId() { return id; }
        public void setId(long id) { this.id = id; }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class ProductProfileRef {
        private long id;
        private String name;

        public long getId() { return id; }
        public void setId(long id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class ProfileRoleRef {
        private long id;
        private String name;

        public long getId() { return id; }
        public void setId(long id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class SortInfo {
        private boolean sorted;
        private boolean unsorted;
        private boolean empty;

        public boolean isSorted() { return sorted; }
        public void setSorted(boolean sorted) { this.sorted = sorted; }

        public boolean isUnsorted() { return unsorted; }
        public void setUnsorted(boolean unsorted) { this.unsorted = unsorted; }

        public boolean isEmpty() { return empty; }
        public void setEmpty(boolean empty) { this.empty = empty; }
    }
}