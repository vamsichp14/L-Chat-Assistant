package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.GdprConsentStatus;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.entity.UserFilter;
import com.kpit.limas.dao.entity.UserGroupUpdate;
import com.kpit.limas.service.exception.LimasException;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * The Interface IUserService.
 */
@SuppressWarnings("PMD.TooManyMethods")
public interface IuserService extends IgenericService<User, User> {

    /** The count exceed msg. */
    String COUNT_EXCEED_MSG = "licenseCountExceeded";

    /**
     * Find by email.
     *
     * @param email the email
     * @return the user
     */
    User findByEmail(final String email);

    /**
     * Find by clientId.
     *
     * @param clientId the clientId
     * @return the user
     */
    User findByClientId(final String clientId);

    /**
     * Find by group id.
     *
     * @param groupId the group id
     * @return the list
     */
    List<User> findByGroupId(final long groupId);

    /**
     * Find by group.
     *
     * @param group the group
     * @return the sets the
     */
    Set<User> findByGroup(final Group group);

    /**
     * Find by groups.
     *
     * @param groups the groups
     * @return the sets the
     */
    Set<User> findByGroups(final Set<Group> groups);

    /**
     * Find by group pageable.
     *
     * @param pa     the pa
     * @param groups the groups
     * @return the page
     */
    Page<User> findByGroupPageable(final Pageable pa, final long... groups);

    /**
     * Find by group and filter pageable.
     *
     * @param pa            the pa
     * @param groupIdsArray the group ids array
     * @param userFilter    the user filter
     * @return the page
     * @throws LimasException the limas exception
     */
    Page<User> findByGroupAndFilterPageable(final Pageable pa, final long[] groupIdsArray, final UserFilter userFilter)
            throws LimasException;

    /**
     * Find all pageable.
     *
     * @param pageable the pageable
     * @return the page
     */
    Page<User> findAllPageable(final Pageable pageable);

    /**
     * Find users associated with system user.
     *
     * @param systemUserId the system user id
     * @return the sets the
     */
    Set<User> findUsersAssociatedWithSystemUser(final long systemUserId);

    /**
     * Find by email and client id.
     *
     * @param email    the email
     * @param clientId the client id
     * @return the user
     */
    User findByEmailAndClientId(final String email, final String clientId);

    /**
     * Update user.
     *
     * @param e the e
     * @return the user
     * @throws LimasException the limas exception
     */
    User updateUser(final User e) throws LimasException;

    /**
     * Generate token.
     *
     * @param email the email
     * @return the string
     */
    public String generateToken(final String email);

    /**
     * Search email by contains.
     *
     * @param email the email
     * @return the sets the
     */
    Set<User> searchEmailByContains(final String email);

    /**
     * Delete dependent user entities.
     *
     * @param user the user
     * @throws LimasException the limas exception
     */
    public void deleteDependentUserEntities(final User user) throws LimasException;

    /**
     * Removes the unwante objects.
     *
     * @param user the user
     * @return the user
     */
    User removeUnwanteObjects(User user);

    /**
     * Update user group.
     *
     * @param userGroupUpdate the user group update
     * @return true, if successful
     */
    boolean updateUserGroup(UserGroupUpdate userGroupUpdate);

    /**
     * Find by uuid.
     *
     * @param uuid the uuid
     * @return User
     */
    public User findByUuid(String uuid);

    /**
     * Update only the GDPR Consent status and comments for a user.
     * Does not touch Licenses, Hardware IDs, Group, or other User fields.
     *
     * @param userId   numeric database ID of the User
     * @param status   the new GDPR Consent status
     * @param comments the optional comment string (may be null)
     * @throws LimasException if the user is not found
     */
    void updateGdprConsent(long userId, GdprConsentStatus status, String comments) throws LimasException;

    /**
     * Delete a single License by its numeric ID after verifying ownership.
     *
     * @param userId    numeric ID of the owning User
     * @param licenseId numeric ID of the License to delete
     * @throws LimasException if the License does not exist or does not belong to the User
     */
    void deleteLicense(long userId, long licenseId) throws LimasException;
}
