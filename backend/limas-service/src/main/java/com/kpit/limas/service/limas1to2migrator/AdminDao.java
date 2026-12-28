package com.kpit.limas.service.limas1to2migrator;

import java.util.Objects;

/**
 * The Class AdminDao.
 *
 */
public class AdminDao {

    private long id;

    private String email;

    private String username;

    private String locale;

    private boolean enabled;

    private String password;

    private String role;

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getLocale() {
        return locale;
    }

    public void setLocale(String locale) {
        this.locale = locale;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    /**
     * The Class AdminDao.
     *
     */
    public AdminDao(long id, String email, String username, String locale, boolean enabled, String password, String role) {
        super();
        this.id = id;
        this.email = email;
        this.username = username;
        this.locale = locale;
        this.enabled = enabled;
        this.password = password;
        this.role = role;
    }

    @Override
    public String toString() {
        return "AdminDao [id=" + id + ", email=" + email + ", username=" + username + ", locale=" + locale + ", enabled=" + enabled + ", password=" + password + ", role=" + role
                + "]";
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(email, enabled, id, locale, password, role, username);
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) {
            return true;
        }
        if (obj == null) {
            return false;
        }
        if (getClass() != obj.getClass()) {
            return false;
        }
        AdminDao other = (AdminDao) obj;
        return id == other.id && enabled == other.enabled && Objects.equals(email, other.email) && Objects.equals(locale, other.locale);
    }
    
}
