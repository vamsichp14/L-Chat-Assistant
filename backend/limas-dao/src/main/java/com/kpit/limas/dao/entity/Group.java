package com.kpit.limas.dao.entity;

import com.fasterxml.jackson.annotation.JsonIdentityInfo;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.ObjectIdGenerators;
import jakarta.persistence.CascadeType;
import org.hibernate.annotations.BatchSize;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import javax.validation.constraints.NotBlank;

/**
 * The Class Group.
 */
@Entity
@Table(name = "USER_GROUP")
@JsonIdentityInfo(generator = ObjectIdGenerators.UUIDGenerator.class)
public class Group {

    /** The id. */
    @Id
    @Column(name = "ID", nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    /** The name. */
    @NotBlank(message = "GroupName cannot be empty")
    @Column(unique = true, nullable = false)
    private String name;

    /** The comment. */
    private String comment;

    /** The parent. */
    @ManyToOne(optional = true)
    @JoinColumn(name = "PARENT_ID")
    private Group parent;

    /** The children. */
    @OneToMany(cascade = CascadeType.REMOVE, mappedBy = "parent", fetch = FetchType.LAZY)
    @BatchSize(size = 50)
    private final Set<Group> children = new HashSet<>();

    /** The floating license configs. */
    @OneToMany(fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "GROUP_ID")
    @Column(nullable = true)
    private final Set<FloatingLicenseConfig> floatingLicenseConfigs = new HashSet<>();

    /** The is customer config. */
    @JsonProperty("isCustomerConfig")
    private Boolean isCustomerConfig = false;

    /** The enabled. */
    private boolean enabled = true;

    private String uuid;

    /**
     * Instantiates a new group.
     */
    public Group() {

    }

    /**
     * Gets the name.
     *
     * @return the name
     */
    public String getName() {
        return name;
    }

    /**
     * Instantiates a new group.
     *
     * @param name the name
     * @param comment the comment
     * @param parentGroup the parent group
     * @param childGroups the child groups
     * @param enabled the enabled
     */
    public Group(final String name, final String comment, final Group parentGroup, final Set<Group> childGroups,
            final boolean enabled) {
        super();
        this.name = name;
        this.comment = comment;
        this.parent = parentGroup;
        if (null != childGroups) {
            this.children.addAll(childGroups);
        }
        this.enabled = enabled;
    }

    /**
     * Instantiates a new group.
     *
     * @param name the name
     * @param comment the comment
     * @param parentGroup the parent group
     * @param childGroups the child groups
     * @param isCustomerConfig the is customer config
     * @param enabled the enabled
     */
    public Group(final String name, final String comment, final Group parentGroup, final Set<Group> childGroups,
            final Boolean isCustomerConfig, final boolean enabled) {
        this(name, comment, parentGroup, childGroups, enabled);
        this.isCustomerConfig = isCustomerConfig;
    }

    /**
     * Sets the name.
     *
     * @param groupName the new name
     */
    public void setName(final String groupName) {
        this.name = groupName;
    }

    /**
     * Gets the comment.
     *
     * @return the comment
     */
    public String getComment() {
        return comment;
    }

    /**
     * Sets the comment.
     *
     * @param comment the new comment
     */
    public void setComment(final String comment) {
        this.comment = comment;
    }

    /**
     * Gets the parent.
     *
     * @return the parent
     */
    public Group getParent() {
        return parent;
    }

    /**
     * Sets the parent.
     *
     * @param parent the new parent
     */
    public void setParent(final Group parent) {
        this.parent = parent;
    }

    /**
     * Gets the children.
     *
     * @return the children
     */
    public Set<Group> getChildren() {
        return this.children;
    }

    /**
     * Sets the children.
     *
     * @param children the new children
     */
    public void setChildren(final Set<Group> children) {
        this.children.clear();
        this.children.addAll(children);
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
     * Gets the id.
     *
     * @return the id
     */
    public long getId() {
        return id;
    }

    /**
     * Set the id.
     *
     */
    public void setId(final long id) {
        this.id = id;
    }

    /**
     * Reset id.
     */
    public void resetId() {
        this.id = 0;
    }

    /**
     * Gets the floating license configs.
     *
     * @return the floating license configs
     */
    public Set<FloatingLicenseConfig> getFloatingLicenseConfigs() {
        return new HashSet<>(floatingLicenseConfigs);
    }

    /**
     * Sets the floating license configs.
     *
     * @param floatingLicenseConfigs the new floating license configs
     */
    public void setFloatingLicenseConfigs(final Set<FloatingLicenseConfig> floatingLicenseConfigs) {
        this.floatingLicenseConfigs.clear();
        this.floatingLicenseConfigs.addAll(floatingLicenseConfigs);
    }

    /**
     * Gets the checks if is customer config.
     *
     * @return the checks if is customer config
     */
    public Boolean getIsCustomerConfig() {
        return isCustomerConfig;
    }

    /**
     * Sets the checks if is customer config.
     *
     * @param isCustomerConfig the new checks if is customer config
     */
    public void setIsCustomerConfig(final Boolean isCustomerConfig) {
        this.isCustomerConfig = isCustomerConfig;
    }


    /**
     * To string.
     *
     * @return the string
     */
    @Override
    public String toString() {
        return "Group [id=" + id + ", name=" + name + ", isCustomerConfig=" + isCustomerConfig + ", enabled=" + enabled
                + "]";
    }

    public String getUuid() {
        return uuid;
    }

    public void setUuid() {
        this.uuid = UUID.randomUUID().toString();
    }

}
