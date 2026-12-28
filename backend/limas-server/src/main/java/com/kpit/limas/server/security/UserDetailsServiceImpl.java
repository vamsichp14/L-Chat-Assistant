package com.kpit.limas.server.security;

import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.repository.IsystemUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/**
 * The Class UserDetailsServiceImpl.
 */
@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    /** The slf 4 j logger. */
    private static final Logger slf4jLogger = LoggerFactory.getLogger(UserDetailsServiceImpl.class);
    

    /** The system user repository. */
    @Autowired
    IsystemUserRepository systemUserRepository;

    /**
     * Load user by username.
     *
     * @param userName the user name
     * @return the user details
     * @throws UsernameNotFoundException the username not found exception
     */
    @Override
    public UserDetails loadUserByUsername(String userName) {
        slf4jLogger.debug("Loading User Details From user repository");
        SystemUser systemUser = systemUserRepository.findByUserName(userName);
        if (systemUser != null) {
            if (Boolean.FALSE.equals(systemUser.getIsCustomerConfig())) {
                return new User(systemUser.getUserName(), systemUser.getPassword(), systemUser.isEnabled(),
                        systemUser.isEnabled(), systemUser.isEnabled(), systemUser.isEnabled(),
                        AuthorityUtils.createAuthorityList("SUPERUSER"));
            } else {
                throw new UsernameNotFoundException("could not find the user '" + userName + "'");
            }
        } else {
            throw new UsernameNotFoundException("could not find the user '" + userName + "'");
        }
    }

}
