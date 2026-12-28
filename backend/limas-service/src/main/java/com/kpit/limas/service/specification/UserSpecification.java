package com.kpit.limas.service.specification;

import com.kpit.limas.dao.entity.HardwareId;
import com.kpit.limas.dao.entity.License;
import com.kpit.limas.dao.entity.ProductProfile;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dao.entity.UserFilter;
import com.kpit.limas.dao.repository.IhardwareIdRepository;
import com.kpit.limas.dao.repository.IlicenseRepository;
import com.kpit.limas.dao.repository.IproductProfileRepository;
import com.kpit.limas.dao.repository.IuserRepository;
import com.kpit.limas.service.api.IlicenseService;
import com.kpit.limas.service.api.IuserService;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.io.ObjectStreamException;
import java.io.Serializable;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

// TODO: Auto-generated Javadoc
/**
 * The Class UserSpecification will Specify user Specification.
 */
@SuppressWarnings("squid:S107")
public class UserSpecification implements Specification<User>, Serializable {

    /** The Constant serialVersionUID. */
    private static final long serialVersionUID = 4L;

    /** The Constant slf4jLogger. */
    private static final Logger slf4jLogger = LoggerFactory.getLogger(UserSpecification.class);

    /** The Constant ENABLED. */
    protected static final String ENABLED = "enabled";

    /** The Constant USER. */
    protected static final String USER = "user";

    /** The Constant EXPIRATION_DATE. */
    public static final String EXPIRATION_DATE = "expirationDate";

    /** The Constant MAINTENANCE_DATE. */
    public static final String MAINTENANCE_DATE = "maintenanceDate";

    /** The Constant PRODUCT_PROFILE. */
    public static final String PRODUCT_PROFILE = "productProfile";

    /** The Constant HARDWAREID. */
    public static final String HARDWAREID = "hardwareIds";

    /** The Constant FIRST_NAME. */
    public static final String FIRST_NAME = "firstName";

    /** The Constant LAST_NAME. */
    public static final String LAST_NAME = "lastName";

    /** The Constant EMAIL. */
    public static final String EMAIL = "email";

    /** The Constant COMPANY. */
    public static final String COMPANY = "company";

    /** The Constant CONTACT. */
    public static final String CONTACT = "contact";

    /** The Constant LOCALE. */
    public static final String LOCALE = "local";

    /** The Constant DELIVERYNOTE. */
    public static final String DELIVERYNOTE = "deliveryNote";

    /** The Constant GROUP. */
    public static final String GROUP = "group";

    /** The Constant LICENSE. */
    public static final String LICENSE = "licenses";

    /** The entity specification executor. */
    protected transient JpaSpecificationExecutor<User> entitySpecificationExecutor;

    /** The user filter. */
    protected transient UserFilter userFilter;

    /** The group ids. */
    protected transient long[] groupIds;

    /** The product profile repository. */
    protected transient IproductProfileRepository productProfileRepository;

    /** The license repository. */
    protected transient IlicenseRepository licenseRepository;

    /** The hardware id repository. */
    protected transient IhardwareIdRepository hardwareIdRepository;

    /** The license service. */
    protected transient IlicenseService licenseService;

    /** The user service. */
    protected transient IuserService userService;

    /** The user repository. */
    protected transient IuserRepository userRepository;

    /**
     * Instantiates a new user specification.
     *
     * @param userFilter               the user filter
     * @param groupIds                 the group ids
     * @param userRepository           the user repository
     * @param licenseRepository        the license repository
     * @param productProfileRepository the product profile repository
     * @param licenseService           the license service
     * @param hardwareIdRepository     the hardware id repository
     * @param userService              the user service
     */

    public UserSpecification(final UserFilter userFilter, final long[] groupIds, final IuserRepository userRepository,
            final IlicenseRepository licenseRepository, final IproductProfileRepository productProfileRepository,
            final IlicenseService licenseService, final IhardwareIdRepository hardwareIdRepository,
            final IuserService userService) {
        this.userFilter = userFilter;
        this.groupIds = groupIds == null ? null : groupIds.clone();
        this.entitySpecificationExecutor = userRepository;
        this.productProfileRepository = productProfileRepository;
        this.licenseService = licenseService;
        this.hardwareIdRepository = hardwareIdRepository;
        this.licenseRepository = licenseRepository;
        this.userService = userService;

    }

    /**
     * Read resolve.
     *
     * @return the object
     * @throws ObjectStreamException the object stream exception
     */
    protected Object readResolve() throws ObjectStreamException {
        return this;
    }

    /**
     * Append predicate set 2.
     *
     * @param predicate the predicate
     * @param root the root
     * @param criteriaBuilder the criteria builder
     * @return the predicate
     */
    private Predicate appendPredicateSet2(Predicate predicate, Root<User> root, CriteriaBuilder criteriaBuilder) {
        var aggregatedPredicate = predicate;

        // email
        if (!userFilter.geteMail().isEmpty()) {
            final Predicate email = criteriaBuilder.like((root.get(EMAIL)),
                    "%".concat(userFilter.geteMail()).concat("%"));
            aggregatedPredicate = criteriaBuilder.and(aggregatedPredicate, email);
        }

        // company
        if (!userFilter.getCompany().isEmpty()) {
            final Predicate company = criteriaBuilder.like((root.get(COMPANY)),
                    "%".concat(userFilter.getCompany()).concat("%"));
            aggregatedPredicate = criteriaBuilder.and(aggregatedPredicate, company);
        }

        // contact
        if (!userFilter.getContact().isEmpty()) {
            final Predicate contact = criteriaBuilder.like((root.get(CONTACT)),
                    "%".concat(userFilter.getContact()).concat("%"));
            aggregatedPredicate = criteriaBuilder.and(aggregatedPredicate, contact);
        }

        // local
        if (!userFilter.getLocale().isEmpty()) {
            final Predicate local = criteriaBuilder.like((root.get(LOCALE)),
                    "%".concat(userFilter.getLocale()).concat("%"));
            aggregatedPredicate = criteriaBuilder.and(aggregatedPredicate, local);
        }

        // deliveryNote
        if (!userFilter.getDeliveryNote().isEmpty()) {
            final Predicate delivery = criteriaBuilder.like((root.get(DELIVERYNOTE)),
                    "%".concat(userFilter.getDeliveryNote()).concat("%"));
            aggregatedPredicate = criteriaBuilder.and(aggregatedPredicate, delivery);
        }

        String firstNameInput = userFilter.getFirstName() == null ? "" : userFilter.getFirstName().trim().toLowerCase(Locale.ROOT);
        String lastNameInput = userFilter.getLastName() == null ? "" : userFilter.getLastName().trim().toLowerCase(Locale.ROOT);
        if (!firstNameInput.isEmpty() && lastNameInput.isEmpty()) {
            String pattern = "%" + firstNameInput + "%";
            Predicate firstNameLike = criteriaBuilder.like(criteriaBuilder.lower(root.get(FIRST_NAME)), pattern);
            Predicate lastNameLike = criteriaBuilder.like(criteriaBuilder.lower(root.get(LAST_NAME)), pattern);
            Predicate emailLike = criteriaBuilder.like(criteriaBuilder.lower(root.get(EMAIL)), pattern);
            aggregatedPredicate = criteriaBuilder.and(aggregatedPredicate, criteriaBuilder.or(firstNameLike, lastNameLike, emailLike));
        } else {
            if (!firstNameInput.isEmpty()) {
                Predicate firstName = criteriaBuilder.like(criteriaBuilder.lower(root.get(FIRST_NAME)), "%" + firstNameInput + "%");
                aggregatedPredicate = criteriaBuilder.and(aggregatedPredicate, firstName);
            }
            if (!lastNameInput.isEmpty()) {
                Predicate lastName = criteriaBuilder.like(criteriaBuilder.lower(root.get(LAST_NAME)), "%" + lastNameInput + "%");
                aggregatedPredicate = criteriaBuilder.and(aggregatedPredicate, lastName);
            }
        }
        return aggregatedPredicate;
    }

    /**
     * Append predicate set 1.
     *
     * @param predicate the predicate
     * @param root the root
     * @param criteriaBuilder the criteria builder
     * @return the predicate
     */
    private Predicate appendPredicateSet1(Predicate predicate, Root<User> root, CriteriaQuery<?> query, CriteriaBuilder criteriaBuilder) {
        var aggregatedPredicate = predicate;
        // productProfile — filter via subquery on License, avoiding N+1 entity loads
        if (userFilter.getProductProfileIds() != null && !userFilter.getProductProfileIds().isEmpty()) {
            Subquery<Long> subquery = query.subquery(Long.class);
            Root<License> licenseRoot = subquery.from(License.class);
            subquery.select(licenseRoot.get("user").get("id"))
                    .where(licenseRoot.get("productProfile").get("id").in(userFilter.getProductProfileIds()));
            aggregatedPredicate = criteriaBuilder.and(aggregatedPredicate, root.get("id").in(subquery));
        }

        // hardwareId
        if (userFilter.getHardwareIds() != null) {
            final List<User> userH = getUsersByHardwareId(userFilter);
            if (!userH.isEmpty()) {
                final Predicate hardwareId = criteriaBuilder.isTrue(root.in(userH));
                aggregatedPredicate = criteriaBuilder.and(aggregatedPredicate, hardwareId);
            }
        }
        return aggregatedPredicate;
    }

    /**
     * To predicate.
     *
     * @param root            the root
     * @param query           the query
     * @param criteriaBuilder the criteria builder
     * @return the predicate
     */
    @Override
    public Predicate toPredicate(Root<User> root, CriteriaQuery<?> query, CriteriaBuilder criteriaBuilder) {
        final List<Long> list = new ArrayList<>(groupIds.length);
        for (final long id : groupIds) {
            list.add(id);
        }
        final List<Boolean> userState = getUsersbyState(userFilter);
        Predicate predicate = criteriaBuilder.and(criteriaBuilder.isTrue(root.get(ENABLED).in(userState)),
                criteriaBuilder.isTrue(root.get(GROUP).get("id").in(list)));

        // expirationDate
        if (!userFilter.getExpirationDate().isEmpty()) {
            final Join<User, License> licenseJoin = root.join(LICENSE);
            try {
                final Date date1 = new SimpleDateFormat("MMMM d, yyyy", Locale.ENGLISH).parse(userFilter.getExpirationDate());
                final Predicate expirationDate = criteriaBuilder.lessThanOrEqualTo(licenseJoin.get(EXPIRATION_DATE), date1);
                predicate = criteriaBuilder.and(predicate, expirationDate);
            } catch (final ParseException e) {
                slf4jLogger.debug(e.getLocalizedMessage());
            }
        }

        // maintenanceDate
        if (!userFilter.getMaintenanceDate().isEmpty()) {
            final Join<User, License> licenseJoin = root.join(LICENSE);
            try {
                final Date date1 = new SimpleDateFormat("MMMM d, yyyy", Locale.ENGLISH)
                        .parse(userFilter.getMaintenanceDate());
                final Predicate maintenanceDate = criteriaBuilder.lessThanOrEqualTo(licenseJoin.get(MAINTENANCE_DATE), date1);
                predicate = criteriaBuilder.and(predicate, maintenanceDate);
            } catch (final ParseException e) {
                slf4jLogger.debug(e.getLocalizedMessage());
            }
        }

        final Predicate agregatedPredicate = appendPredicateSet1(predicate, root, query, criteriaBuilder);

        return appendPredicateSet2(agregatedPredicate, root, criteriaBuilder);

    }

    /**
     * Gets the profiles.
     *
     * @param userFilter the user filter
     * @return the profiles
     */
    public List<ProductProfile> getProfiles(UserFilter userFilter) {
        final List<Long> profiles = userFilter.getProductProfileIds();
        final List<ProductProfile> pprofile = new ArrayList<>(profiles.size());
        for (final long i : profiles) {
            final ProductProfile profile = productProfileRepository.findById(i);
            pprofile.add(profile);
        }
        return pprofile;
    }

    /**
     * Gets the users by hardware id.
     *
     * @param userFilter the user filter
     * @return the users by hardware id
     */
    public List<User> getUsersByHardwareId(UserFilter userFilter) {
        final List<User> users = new ArrayList<>();
        final List<String> hardwareIds = userFilter.getHardwareIds();
        for (final String hwIdString : hardwareIds) {
            final Set<HardwareId> hids = hardwareIdRepository.findByHardwareIdString(hwIdString);
            for (final HardwareId hstring : hids) {
                final User user = hstring.getUser();
                users.add(user);
            }
        }

        return users;
    }

    
    /**
     * Gets the usersby state.
     *
     * @param userFilter the user filter
     * @return the usersby state
     */
    private List<Boolean> getUsersbyState(final UserFilter userFilter) {
        return switch (userFilter.getUserState()) {
            case ALL -> List.of(false, true);
            case ENABLED_ONLY -> List.of(true);
            default -> List.of(false);
        };
    }
}
