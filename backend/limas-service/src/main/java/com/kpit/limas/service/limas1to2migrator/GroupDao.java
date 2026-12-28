package com.kpit.limas.service.limas1to2migrator;

/**
 * The Class GroupDao.
 *
 */
public class GroupDao {

    private String name;

    private String comment;

    private String parentGroup;

    private boolean enabled;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public String getParentGroup() {
        return parentGroup;
    }

    public void setParentGroup(String parentGroup) {
        this.parentGroup = parentGroup;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    /**
     * GroupDao method.
     *
     */
    public GroupDao(String name, String comment, String parentGroup, boolean enabled) {
        super();
        this.name = name;
        this.comment = comment;
        this.parentGroup = parentGroup;
        this.enabled = enabled;
    }

    public GroupDao() {
        super();
    }
}
