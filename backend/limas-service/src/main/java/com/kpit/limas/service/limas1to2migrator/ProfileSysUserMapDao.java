package com.kpit.limas.service.limas1to2migrator;

/**
 * The Class ProfileSysUserMapDao.
 *
 */
public class ProfileSysUserMapDao {

    private String profileName;

    private String sysUserName;

    public String getProfileName() {
        return profileName;
    }

    public void setProfileName(String profileName) {
        this.profileName = profileName;
    }

    public String getSysUserName() {
        return sysUserName;
    }

    public void setSysUserName(String sysUserName) {
        this.sysUserName = sysUserName;
    }

    /**
     * ProfileSysUserMapDao method.
     *
     */
    public ProfileSysUserMapDao(String profileName, String sysUserName) {
        super();
        this.profileName = profileName;
        this.sysUserName = sysUserName;
    }

    public ProfileSysUserMapDao() {
        super();
    }

}
