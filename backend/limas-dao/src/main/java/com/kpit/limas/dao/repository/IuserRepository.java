package com.kpit.limas.dao.repository;


import com.kpit.limas.dao.entity.Group;
import com.kpit.limas.dao.entity.User;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * The Interface IUserRepository.
 */
@Repository
@SuppressWarnings({ "PMD.TooManyMethods", "PMD.ExcessiveParameterList", "PMD.UseObjectForClearerAPI", "CHECKSTYLE.sizes.LineLengthCheck",
    "java:S107" })
public interface IuserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {

    /**
     * Search email by contains.
     *
     * @param email the email
     * @return the sets the
     */
    // SearchEmail
    @Query("select u FROM User u WHERE u.email like %:email%")
    Set<User> searchEmailByContains(final @Param("email") String email);

    /**
     * Find by email.
     *
     * @param email the email
     * @return the user
     */
    User findByEmail(String email);

    /**
     * Find by clientId.
     *
     * @param clientId the clientId
     * @return the user
     */
    User findByClientId(String clientId);

    /**
     * Find by group id.
     *
     * @param groupId the group id
     * @return the list
     */
    List<User> findByGroupId(long groupId);

    /**
     * Find by group.
     *
     * @param groupId the group id
     * @return the list
     */
    List<User> findByGroup(Group groupId);

    /**
     * Find by group id in.
     *
     * @param pageable the pageable
     * @param groupIds the group ids
     * @return the page
     */
    Page<User> findByGroupIdIn(Pageable pageable, List<Long> groupIds);

    /**
     * Find distinct by group id in and enabled in and first name contains and last name contains and email contains and company contains and contact contains and local contains.
     *
     * @param pageable the pageable
     * @param groupIds the group ids
     * @param states the states
     * @param firstName the first name
     * @param lastName the last name
     * @param email the email
     * @param company the company
     * @param contact the contact
     * @param local the local
     * @return the page
     */
    Page<User> findDistinctByGroupIdInAndEnabledInAndFirstNameContainsAndLastNameContainsAndEmailContainsAndCompanyContainsAndContactContainsAndLocalContains(
            Pageable pageable, List<Long> groupIds, List<Boolean> states, String firstName, String lastName,
            String email, String company, String contact, String local);

    /**
     * Find distinct by group id in and enabled in and first name contains and last name contains and email contains and company contains and contact contains.
     *
     * @param pageable the pageable
     * @param groupIds the group ids
     * @param states the states
     * @param firstName the first name
     * @param lastName the last name
     * @param email the email
     * @param company the company
     * @param contact the contact
     * @return the page
     */
    Page<User> findDistinctByGroupIdInAndEnabledInAndFirstNameContainsAndLastNameContainsAndEmailContainsAndCompanyContainsAndContactContains(
            Pageable pageable, List<Long> groupIds, List<Boolean> states, String firstName, String lastName,
            String email, String company, String contact);

    /**
     * Find distinct by group id in and enabled in and first name contains and last name contains and email contains and company contains and local contains.
     *
     * @param pageable the pageable
     * @param groupIds the group ids
     * @param states the states
     * @param firstName the first name
     * @param lastName the last name
     * @param email the email
     * @param company the company
     * @param local the local
     * @return the page
     */
    Page<User> findDistinctByGroupIdInAndEnabledInAndFirstNameContainsAndLastNameContainsAndEmailContainsAndCompanyContainsAndLocalContains(
            Pageable pageable, List<Long> groupIds, List<Boolean> states, String firstName, String lastName,
            String email, String company, String local);

    /**
     * Find distinct by group id in and enabled in and first name contains and last name contains and email contains and company contains.
     *
     * @param pageable the pageable
     * @param groupIds the group ids
     * @param states the states
     * @param firstName the first name
     * @param lastName the last name
     * @param email the email
     * @param company the company
     * @return the page
     */
    Page<User> findDistinctByGroupIdInAndEnabledInAndFirstNameContainsAndLastNameContainsAndEmailContainsAndCompanyContains(
            Pageable pageable, List<Long> groupIds, List<Boolean> states, String firstName, String lastName,
            String email, String company);

    /**
     * Find distinct by group id in and enabled in and first name contains and last name contains and email contains.
     *
     * @param pageable the pageable
     * @param groupIds the group ids
     * @param states the states
     * @param firstName the first name
     * @param lastName the last name
     * @param email the email
     * @return the page
     */
    Page<User> findDistinctByGroupIdInAndEnabledInAndFirstNameContainsAndLastNameContainsAndEmailContains(
            Pageable pageable, List<Long> groupIds, List<Boolean> states, String firstName, String lastName,
            String email);

    /**
     * Find by email and client id.
     *
     * @param email the email
     * @param clientId the client id
     * @return the user
     */
    User findByEmailAndClientId(String email, String clientId);
    
    /**
     * Find by uuid.
     *
     * @param uuid the uuid
     * @return User
     */
    User findByUuid(String uuid);
}
