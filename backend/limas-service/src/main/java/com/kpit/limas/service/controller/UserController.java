package com.kpit.limas.service.controller;

import com.kpit.limas.dao.entity.GdprConsent;
import com.kpit.limas.service.dto.GdprConsentUpdateRequest;
import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.ProfileRole;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.entity.UserFilter;
import com.kpit.limas.dao.entity.UserGroupUpdate;
import com.kpit.limas.dto.LimasUserDto;
import com.kpit.limas.service.api.IproductProfileService;
import com.kpit.limas.service.api.IuserService;
import com.kpit.limas.service.dto.UserDto;
import com.kpit.limas.service.exception.LimasException;
import edu.umd.cs.findbugs.annotations.SuppressFBWarnings;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.transaction.Transactional;
import jakarta.transaction.Transactional.TxType;
import jakarta.validation.Valid;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.apache.commons.collections.CollectionUtils;
import org.apache.commons.lang3.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * The Class UserController.
 */
@RestController
@RequestMapping("/limas/api/users")
@OpenAPIDefinition(tags = { @Tag(name = "User", description = "Operations pertaining to users") })
@SuppressWarnings("PMD.TooManyMethods")
@SuppressFBWarnings(
        value = {"ENTITY_LEAK", "ENTITY_MASS_ASSIGNMENT"},
        justification = "This controller preserves the existing user request and response contract used by current clients")
public class UserController {

    /** The Constant API_CRITERIA_ID. */
    private static final String API_CRITERIA_ID = "id";
    
    /** The Constant CLINET_ID. */
    private static final String CLIENT_ID = "clientId";

    /** The logger. */
    private final Logger logger = LoggerFactory.getLogger(UserController.class);

    /** The user service. */
    @Autowired
    IuserService userService;

    /** The product profile service. */
    @Autowired
    IproductProfileService productProfileService;

    @Value("${limas.entities.select.criteria}")
    private String apiCriteria;
    
    /** The default User identifier can be clientId or emailId. */
    @Value("${defaultUserIdentifier}")
    private String defaultUserIdentifier;
    
    /**
     * Creates the.
     *
     * @param userDto the user
     * @return the response entity
     * @throws LimasException the limas exception
     */

    @PostMapping
    @Transactional(value = TxType.REQUIRES_NEW)
    @Operation(summary = "Create a user")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<UserDto> create(@Valid @RequestBody LimasUserDto userDto) throws LimasException {

        User user = new User();

        user.setClientId(userDto.getClientId());
        user.setCompany(userDto.getCompany());
        user.setContact(userDto.getContact());
        user.setDeliveryNote(userDto.getDeliveryNote());
        user.setEmail(userDto.getEmail());
        user.setEnabled(true);
        user.setFirstName(userDto.getFirstName());
        user.setGdprConsent(userDto.getGdprConsent());
        user.setGroup(userDto.getGroup());
        user.setHardwareIds(null != userDto.getHardwareIds() ? userDto.getHardwareIds() : new HashSet<>());
        user.setLastName(userDto.getLastName());
        user.setLicenses(null != userDto.getLicenses() ? userDto.getLicenses() : new HashSet<>());
        user.setLocal(userDto.getLocal());
        user.setPassword(userDto.getPassword());
        user.setSecurityToken(userDto.getSecurityToken());

        logger.info("Saving user {}", userDto.getEmail());
        User userSaved = userService.save(user);
        return new ResponseEntity<>(generateUserDto(userSaved), HttpStatus.CREATED);
    }

    /**
     * Find.
     *
     * @param email the email
     * @return the response entity
     */

    @GetMapping(value = "{email:.+}")
    @Operation(summary = "Find a user for the given email address")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<UserDto> find(@PathVariable("email") String email) {
        final User user = userService.findByEmail(email);
        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(generateUserDto(user), HttpStatus.OK);
        }
    }

    /**
     * User dto generator.
     *
     * @param user object.
     * @return dto.
     */
    private UserDto generateUserDto(User user) {
        return new UserDto(user.getId(), user.getFirstName(), user.getLastName(), user.getEmail(), user.getCompany(),
                user.getContact(), user.getLocal(), user.getPassword(), user.getGroup(), user.getHardwareIds(),
                user.getLicenses(), user.isEnabled(), user.getDeliveryNote(), user.getSecurityToken(),
                user.getVersionTime(), user.getGdprConsent(), user.getClientId());
    }

    /**
     * Find by id.
     *
     * @param idString the id
     * @return the response entity
     */

    @GetMapping(value = "i/{id}")
    @Operation(summary = "Find a user for the given identity (id)")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<UserDto> findById(@PathVariable("id") String idString) {
        User user = resolveUser(idString);

        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(generateUserDto(user), HttpStatus.OK);
        }
    }

    private User resolveUser(String idString) {
        User user;
        if (API_CRITERIA_ID.equalsIgnoreCase(apiCriteria)) {
            long id = Long.parseLong(idString);
            user = userService.findOne(id);
        } else {
            user = userService.findByUuid(idString);
        }
        return user;
    }

    /**
     * Find all pagable.
     *
     * @param page the page
     * @param size the size
     * @return the response entity
     */

    @GetMapping(params = { "page", "size" })
    @Operation(summary = "Find a user for the given email address")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<List<User>> findAllPagable(@RequestParam("page") int page, @RequestParam("size") int size) {
        Page<User> users = userService.findAllPageable(PageRequest.of(page, size));
        return new ResponseEntity<>(users.getContent(), HttpStatus.OK);

    }

    /**
     * Find all.
     *
     * @return the response entity
     */

    @GetMapping
    @Operation(summary = "List all users")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<List<User>> findAll() {
        List<User> users = userService.findAll();
        if (null == users || users.isEmpty()) {

            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(users, HttpStatus.OK);
        }
    }

    /**
     * Find by group ids.
     *
     * @param page          the page
     * @param size          the size
     * @param groupIdsArray the group ids array
     * @return the response entity
     */
    @GetMapping(value = "/g", params = { "page", "size", "groupids" })
    @Operation(summary = "List all users for the given group")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<Page<User>> findByGroupIds(@RequestParam("page") int page, @RequestParam("size") int size,
            @RequestParam(value = "groupids") long... groupIdsArray) {

        int pageSize = (size == -1) ? Integer.MAX_VALUE : size;

        Page<User> users = userService.findByGroupPageable(PageRequest.of(page, pageSize), groupIdsArray);
        return new ResponseEntity<>(users, HttpStatus.OK);
    }

    /**
     * Filter by group id — returns lightweight controlled response.
     *
     * @param page          the page
     * @param size          the size
     * @param groupIdsArray the group ids array
     * @param userFilter    the user filter
     * @return the response entity
     */
    @GetMapping(value = "/f")
    @ResponseBody
    @Operation(summary = "Filter all users for the given group and page size")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<UserPageResponse> filterByGroupId(@RequestParam("page") int page, @RequestParam("size") int size,
            @RequestParam(value = "groupids") long[] groupIdsArray, UserFilter userFilter) {

        int pageSize = (size == -1) ? Integer.MAX_VALUE : size;

        try {
            Page<User> users = userService.findByGroupAndFilterPageable(PageRequest.of(page, pageSize), groupIdsArray,
                    userFilter);
            if (CollectionUtils.isNotEmpty(userFilter.getHardwareIds())) {
                Set<String> hardwareIds = userFilter.getHardwareIds().stream().filter(Objects::nonNull).map(String::trim).map(String::toLowerCase).filter(s -> !s.isEmpty())
                    .collect(Collectors.toSet());
                List<User> filteredUsers = users.getContent().stream().filter(user -> {
                    Set<License> matchingLicenses = user.getLicenses().stream().filter(license -> {
                        if (license.getHardwareId() == null || license.getHardwareId().getHardwareId() == null) {
                            return false;
                        }
                        var id = StringUtils.lowerCase(license.getHardwareId().getHardwareId());
                        return hardwareIds.stream().anyMatch(id::contains);
                    }).collect(Collectors.toSet());
                    return matchingLicenses != null && !matchingLicenses.isEmpty();
                }).collect(Collectors.toList());
                Page<User> filteredPage = new PageImpl<>(filteredUsers, PageRequest.of(page, pageSize), filteredUsers.size());
                return new ResponseEntity<>(mapUserPage(filteredPage), HttpStatus.OK);
            }
            return new ResponseEntity<>(mapUserPage(users), HttpStatus.OK);
        } catch (LimasException e) {
            logger.error("Exception while filter by groupId", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Delete.
     *
     * @param userid the userid
     * @return the response entity
     * @throws LimasException the limas exception
     */
    @DeleteMapping(value = "{id}")
    @Operation(summary = "Delete a user")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<User> delete(@PathVariable("id") String userid) throws LimasException {
        try {
            User user = null;
            user = resolveUser(userid);
            userService.delete(user);
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            throw new LimasException("Invalid user ID passed" + e.getMessage(), e);
        }
    }

    /**
     * Update.
     *
     * @param user the user
     * @return the response entity
     */

    @PutMapping
    @Operation(summary = "Update a user")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    @SuppressFBWarnings(
            value = {"ENTITY_LEAK", "ENTITY_MASS_ASSIGNMENT"},
            justification = "This update endpoint preserves the existing user request and response contract for current clients")
    public ResponseEntity<User> update(@RequestBody User user) {
        try {
         
            var userSaved = userService.updateUser(user);
            return new ResponseEntity<>(userSaved, HttpStatus.CREATED);
        } catch (LimasException e) {
            if (e.getCause() != null && IuserService.COUNT_EXCEED_MSG.equals(e.getCause().getMessage())) {
                logger.error("standardLicense count has been reached max set value");
                return new ResponseEntity<>(HttpStatus.FORBIDDEN);
            }
            logger.error("Exception while updating user {}", e.getMessage());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Update only the GDPR Consent status and comments for a user.
     * Does not process Licenses, Hardware IDs, Group, or other User fields.
     *
     * @param userId  numeric database ID of the User
     * @param request the GDPR Consent update payload
     * @return HTTP 200 on success
     */
    @PutMapping(value = "/{id}/gdpr")
    @Operation(summary = "Update GDPR Consent for a user")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<Void> updateGdprConsent(
            @PathVariable("id") final long userId,
            @RequestBody final GdprConsentUpdateRequest request) {
        try {
            userService.updateGdprConsent(userId, request.getStatus(), request.getComments());
            return ResponseEntity.ok().build();
        } catch (final LimasException e) {
            logger.error("Exception while updating GDPR consent for user {}: {}", userId, e.getMessage());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Delete a single License from a User.
     *
     * @param userId    numeric database ID of the User
     * @param licenseId numeric database ID of the License
     * @return HTTP 204 No Content on success
     */
    @DeleteMapping(value = "/{userId}/licenses/{licenseId}")
    @Operation(summary = "Delete a single License")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<Void> deleteLicense(
            @PathVariable("userId") final long userId,
            @PathVariable("licenseId") final long licenseId) {
        try {
            userService.deleteLicense(userId, licenseId);
            return ResponseEntity.noContent().build();
        } catch (final LimasException e) {
            logger.error("Failed to delete License {} for User {}: {}", licenseId, userId, e.getMessage());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * updateGroup.
     *
     * @param userGroupUpdate is userGroupUpdate
     * @return the response entity
     */
    @PutMapping(value = "/updategroup")
    @Operation(summary = "Update a user group")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<HttpStatus> updateGroup(@RequestBody UserGroupUpdate userGroupUpdate) {
        try {
            userService.updateUserGroup(userGroupUpdate);
        } catch (final Exception e) {
            logger.error(e.toString());
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        return new ResponseEntity<>(HttpStatus.OK);
    }

    /**
     * Find by email and client id.
     *
     * @param email    the email
     * @param clientId the client id
     * @return the response entity
     */
    @GetMapping(value = "/d/{email:.+}/{clientId}")
    @Operation(summary = "Find user by email adddress and client id")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDto> findByEmailAndClientId(@PathVariable("email") String email,
            @PathVariable("clientId") String clientId) {
        final User user = userService.findByEmailAndClientId(email, clientId);
        if (null == user) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } else {
            return new ResponseEntity<>(generateUserDto(user), HttpStatus.OK);
        }
    }

    /**
     * Delete by email.
     *
     * @param userid the userid
     * @return the response entity
     */
    @DeleteMapping(value = "/email/{userId}")
    @Operation(summary = "Delete a user")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<HttpStatus> deleteByEmail(@PathVariable("userId") String userid) {
        try {
            User user = userService.findByEmail(userid);
            if (user == null) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            userService.delete(user);
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Delete by clientId.
     *
     * @param clientId the clientId
     * @return the response entity
     */
    @DeleteMapping(value = "/clientid/{clientId}")
    @Operation(summary = "Delete user based on client ID")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<UserDto> deleteByClient(@PathVariable("clientId") String clientId) {
        try {
            User user = userService.findByClientId(clientId);
            if (user == null) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            userService.delete(user);
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Delete by email and profilename.
     *
     * @param emailId     the emailId,
     * @param profileName for profilename
     * @return the response entity
     */
    @DeleteMapping(value = "/email/{emailId}/{profileName}")
    @Operation(summary = "Delete a user and profile")
    @PreAuthorize("hasAnyRole('SUPERUSER','ADMIN')")
    public ResponseEntity<HttpStatus> deleteByEmailAndProfileName(@PathVariable("emailId") String emailId,
            @PathVariable("profileName") String profileName) {
        try {
            User user = userService.findByEmail(emailId);
            if (user == null) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            Set<License> licenses = user.getLicenses();
            final Set<ProductProfile> productProfile = new HashSet<>();
            userService.delete(user);
            for (License license : licenses) {
                if ((license.getProductProfile().getName()).equals(profileName)) {
                    productProfile.add(productProfileService.findOne(license.getProductProfile().getId()));
                }
            }
            for (ProductProfile item : productProfile) {
                if (item != null) {
                    productProfileService.delete(item);
                }
            }
            return new ResponseEntity<>(HttpStatus.OK);
        } catch (final LimasException  e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    
    /**
     * Gets the User by client Id.
     *
     * @param clientId the client id
     * @return the user
     * @Param clinetId the clinetId
     */
    @GetMapping("/clientid/{clientId}")
    @Operation(summary = "Find user for the given clientId")
    public ResponseEntity<User> findUserByClientId(@PathVariable("clientId") String clientId) {
        User user;
        try {
            user = userService.findByClientId(clientId);
            if (null == user) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            return new ResponseEntity<>(user, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // ========================================================================
    // Private static response classes for GET /users/f
    // ========================================================================

    private static class UserPageResponse {
        public List<UserResponse> content;
        public long totalElements;
        public int totalPages;
        public int numberOfElements;
        public int size;
        public int number;
        public boolean first;
        public boolean last;
        public boolean empty;
        public Object sort;

        @SuppressWarnings("unused")
        public UserPageResponse() {}
    }

    private static class UserResponse {
        public long id;
        public String firstName;
        public String lastName;
        public String email;
        public boolean enabled;
        public String company;
        public String contact;
        public String local;
        public String deliveryNote;
        public GroupResponse group;
        public List<HardwareIdResponse> hardwareIds;
        public String gdprConsentStatus;
        public String gdprConsentComments;
        public List<LicenseResponse> licenses;

        @SuppressWarnings("unused")
        public UserResponse() {}
    }

    private static class GroupResponse {
        public long id;
        public String name;
        public boolean enabled;

        @SuppressWarnings("unused")
        public GroupResponse() {}
    }

    private static class HardwareIdResponse {
        public long id;
        public String hardwareIdString;
        public String details;

        @SuppressWarnings("unused")
        public HardwareIdResponse() {}
    }

    private static class LicenseResponse {
        public long id;
        public Date expirationDate;
        public Date maintenanceDate;
        public boolean enabled;
        public HardwareIdResponse hardwareId;
        public ProductProfileResponse productProfile;
        public ProfileRoleResponse profileRole;
        public UserRefResponse user;

        @SuppressWarnings("unused")
        public LicenseResponse() {}
    }

    private static class ProductProfileResponse {
        public long id;
        public String name;

        @SuppressWarnings("unused")
        public ProductProfileResponse() {}
    }

    private static class ProfileRoleResponse {
        public long id;
        public String name;

        @SuppressWarnings("unused")
        public ProfileRoleResponse() {}
    }

    private static class UserRefResponse {
        public long id;

        @SuppressWarnings("unused")
        public UserRefResponse() {}
    }

    // ========================================================================
    // Private mapping methods for GET /users/f
    // ========================================================================

    private UserPageResponse mapUserPage(Page<User> page) {
        UserPageResponse resp = new UserPageResponse();
        resp.content = mapUsers(page.getContent());
        resp.totalElements = page.getTotalElements();
        resp.totalPages = page.getTotalPages();
        resp.numberOfElements = page.getNumberOfElements();
        resp.size = page.getSize();
        resp.number = page.getNumber();
        resp.first = page.isFirst();
        resp.last = page.isLast();
        resp.empty = page.isEmpty();
        resp.sort = page.getSort();
        return resp;
    }

    private List<UserResponse> mapUsers(List<User> users) {
        if (users == null || users.isEmpty()) {
            return Collections.emptyList();
        }
        List<UserResponse> result = new ArrayList<>(users.size());
        for (User user : users) {
            result.add(mapUser(user));
        }
        return result;
    }

    private UserResponse mapUser(User user) {
        UserResponse r = new UserResponse();
        r.id = user.getId();
        r.firstName = user.getFirstName();
        r.lastName = user.getLastName();
        r.email = user.getEmail();
        r.enabled = user.isEnabled();
        r.company = user.getCompany();
        r.contact = user.getContact();
        r.local = user.getLocal();
        r.deliveryNote = user.getDeliveryNote();
        r.group = mapGroup(user.getGroup());
        r.hardwareIds = mapHardwareIds(user.getHardwareIds());
        r.gdprConsentStatus = mapGdprConsentStatus(user.getGdprConsent());
        r.gdprConsentComments =
                user.getGdprConsent() != null
                        ? user.getGdprConsent().getComments()
                        : null;
        r.licenses = mapLicenses(user.getLicenses());
        return r;
    }

    private GroupResponse mapGroup(Group group) {
        if (group == null) {
            return null;
        }
        GroupResponse r = new GroupResponse();
        r.id = group.getId();
        r.name = group.getName();
        r.enabled = group.isEnabled();
        return r;
    }

    private List<HardwareIdResponse> mapHardwareIds(Set<HardwareId> hardwareIds) {
        if (hardwareIds == null || hardwareIds.isEmpty()) {
            return Collections.emptyList();
        }
        List<HardwareIdResponse> result = new ArrayList<>(hardwareIds.size());
        for (HardwareId hw : hardwareIds) {
            HardwareIdResponse r = new HardwareIdResponse();
            r.id = hw.getId();
            r.hardwareIdString = hw.getHardwareId();
            r.details = hw.getDetails();
            result.add(r);
        }
        return result;
    }

    private List<LicenseResponse> mapLicenses(Set<License> licenses) {
        if (licenses == null || licenses.isEmpty()) {
            return Collections.emptyList();
        }
        List<LicenseResponse> result = new ArrayList<>(licenses.size());
        for (License license : licenses) {
            LicenseResponse r = new LicenseResponse();
            r.id = license.getId();
            r.expirationDate = license.getExpirationDate();
            r.maintenanceDate = license.getMaintenanceDate();
            r.enabled = license.isEnabled();
            r.hardwareId = mapHardwareId(license.getHardwareId());
            r.productProfile = mapProductProfile(license.getProductProfile());
            r.profileRole = mapProfileRole(license.getProfileRole());
            r.user = mapUserRef(license.getUser());
            result.add(r);
        }
        return result;
    }

    private HardwareIdResponse mapHardwareId(HardwareId hardwareId) {
        if (hardwareId == null) {
            return null;
        }
        HardwareIdResponse r = new HardwareIdResponse();
        r.id = hardwareId.getId();
        r.hardwareIdString = hardwareId.getHardwareId();
        r.details = hardwareId.getDetails();
        return r;
    }

    private ProductProfileResponse mapProductProfile(ProductProfile productProfile) {
        if (productProfile == null) {
            return null;
        }
        ProductProfileResponse r = new ProductProfileResponse();
        r.id = productProfile.getId();
        r.name = productProfile.getName();
        return r;
    }

    private ProfileRoleResponse mapProfileRole(ProfileRole profileRole) {
        if (profileRole == null) {
            return null;
        }
        ProfileRoleResponse r = new ProfileRoleResponse();
        r.id = profileRole.getId();
        r.name = profileRole.getName();
        return r;
    }

    private UserRefResponse mapUserRef(User user) {
        if (user == null) {
            return null;
        }
        UserRefResponse r = new UserRefResponse();
        r.id = user.getId();
        return r;
    }

    private String mapGdprConsentStatus(GdprConsent gdprConsent) {
        if (gdprConsent == null || gdprConsent.getStatus() == null) {
            return null;
        }
        return gdprConsent.getStatus().name();
    }
}