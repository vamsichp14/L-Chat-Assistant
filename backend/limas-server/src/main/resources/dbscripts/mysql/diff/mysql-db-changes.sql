# -------------------------------------------------------------------------------------------------------------
# -- MySQL script changes from Limas 1.4.9.GA to 1.5.4.GA
# -------------------------------------------------------------------------------------------------------------

# -------------------------------------------------------------------------------------------------------------
# -- MySQL script changes from Limas 1.4.9.GA to 1.5.1.quick-fix starts here
# -------------------------------------------------------------------------------------------------------------

# -------------------------------------------------------------------------------------------------------------
# -- floating_license_checkout_config starts here
# -------------------------------------------------------------------------------------------------------------

CREATE TABLE floating_license_checkout_config (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  checkout_time int(11) NOT NULL,
  fl_config_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  INDEX FK_FL_CONFIG_ID (fl_config_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# -- floating_license_checkout_config ends here
# -------------------------------------------------------------------------------------------------------------

ALTER TABLE floating_license_config ADD COLUMN available_for_checkout bit(1) NOT NULL DEFAULT 0;

# -------------------------------------------------------------------------------------------------------------
# -- MySQL script changes from Limas 1.4.9.GA to 1.5.1.quick-fix ends here
# -------------------------------------------------------------------------------------------------------------

# -------------------------------------------------------------------------------------------------------------
# -- MySQL script changes from Limas 1.5.1.quick-fix to 1.5.4.GA ends here
# -------------------------------------------------------------------------------------------------------------

ALTER TABLE floating_license_checkout_config MODIFY checkout_time int(11);

ALTER TABLE license_request DROP FOREIGN KEY FK_SYSTEM_USER;

ALTER TABLE floating_license DROP FOREIGN KEY FK_PRODUCT_PROFILE_ID;

ALTER TABLE floating_license DROP FOREIGN KEY FK_PROFILE_ROLE_ID;

ALTER TABLE user_limas DROP FOREIGN KEY FK_GROUP_ID;

ALTER TABLE floating_license_config DROP FOREIGN KEY FK_PRODUCT_PROFILE_ID;

ALTER TABLE floating_license_config DROP FOREIGN KEY FK_PROFILE_ROLE_ID;

ALTER TABLE license_request 
	ADD CONSTRAINT FK_LI_SYSTEM_USER 
	FOREIGN KEY (system_user_id) 
	REFERENCES system_user_limas (id)
;

ALTER TABLE user_limas
	ADD CONSTRAINT FK_U_GROUP_ID
	FOREIGN KEY (group_id)
	REFERENCES user_group (id)
	ON UPDATE CASCADE
	ON DELETE CASCADE
;

ALTER TABLE floating_license
	ADD CONSTRAINT FK_FL_PRODUCT_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
	ON UPDATE CASCADE
;

ALTER TABLE floating_license
	ADD CONSTRAINT FK_FL_PROFILE_ROLE_ID
	FOREIGN KEY (profile_role_id)
	REFERENCES profile_role (id)
	ON UPDATE CASCADE
;

ALTER TABLE floating_license_config
	ADD CONSTRAINT FK_FLC_PRODUCT_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
	ON UPDATE CASCADE
;

ALTER TABLE floating_license_config
	ADD CONSTRAINT FK_FLC_PROFILE_ROLE_ID
	FOREIGN KEY (profile_role_id)
	REFERENCES profile_role (id)
	ON UPDATE CASCADE
;

ALTER TABLE license_request ADD COLUMN reasonof_request int(11) NOT NULL DEFAULT 0;

ALTER TABLE license_request ADD COLUMN order_number VARCHAR(255);

ALTER TABLE license_request ADD COLUMN other_request_comments VARCHAR(255);

ALTER TABLE user_limas ADD COLUMN client_id VARCHAR(255) NOT NULL DEFAULT '';

ALTER TABLE user_limas DROP INDEX UK_8xren2po5efbjpyt8qoieevmu;

ALTER TABLE user_limas DROP INDEX user_index_email;

ALTER TABLE user_limas ADD INDEX user_index_email (email);

ALTER TABLE user_limas ADD INDEX user_index_clientId (client_id);

ALTER TABLE user_limas ADD CONSTRAINT UK_US_EM_CL_ID UNIQUE (email, client_id);

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 1.5.7.GA
# -------------------------------------------------------------------------------------------------------------

ALTER TABLE update_config ADD is_squirrel_update_server bit(1) NOT NULL DEFAULT 0;

ALTER TABLE update_config ADD repository_type VARCHAR(255);

CREATE TABLE floating_license_history (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  created_on datetime DEFAULT NULL,
  enabled bit(1) NOT NULL,
  expiring_on datetime DEFAULT NULL,
  deleted_on datetime DEFAULT NULL,
  fl_config_id BIGINT DEFAULT NULL,
  hardware_id varchar(255) DEFAULT NULL,
  user_id bigint(20) NOT NULL,
  product_profile_id bigint(20) DEFAULT NULL,
  profile_role_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

Create INDEX FK_FLH_PRODUCT_PROFILE_ID on floating_license_history (product_profile_id); 
Create INDEX FK_FLH_PROFILE_ROLE_ID on floating_license_history (profile_role_id); 
Create INDEX FK_FLH_FLOATING_LICENSE_CONFIG_ID on floating_license_history (fl_config_id); 

ALTER TABLE floating_license_history
	ADD CONSTRAINT FK_FLH_PRODUCT_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
	ON UPDATE CASCADE
;

ALTER TABLE floating_license_history
	ADD CONSTRAINT FK_FLH_PROFILE_ROLE_ID
	FOREIGN KEY (profile_role_id)
	REFERENCES profile_role (id)
	ON UPDATE CASCADE
;

ALTER TABLE floating_license_history
	ADD CONSTRAINT FK_FLH_USER_ID
	FOREIGN KEY (user_id)
	REFERENCES user_limas (id)
	ON UPDATE CASCADE
;

ALTER TABLE floating_license_history
	ADD CONSTRAINT FK_FLH_FLOATING_LICENSE_CONFIG_ID
	FOREIGN KEY (fl_config_id)
	REFERENCES floating_license_config (id)
	ON UPDATE CASCADE
;

CREATE TABLE update_report (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  cause_of_failure text DEFAULT NULL,
  comments text DEFAULT NULL,
  created_time datetime DEFAULT NULL,
  feature_id VARCHAR(255) DEFAULT NULL,
  feature_version VARCHAR(255) DEFAULT NULL,
  hardware_id varchar(255) DEFAULT NULL,
  status int NOT NULL,
  type VARCHAR(255) DEFAULT NULL,
  system_user_id bigint(20) DEFAULT NULL,
  user_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

ALTER TABLE update_report
	ADD CONSTRAINT FK_UR_USER_ID
	FOREIGN KEY (user_id)
	REFERENCES user_limas (id)
;

ALTER TABLE update_report
	ADD CONSTRAINT FK_UR_SYSTEM_USER
	FOREIGN KEY (system_user_id)
	REFERENCES system_user_limas (id)
;

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 1.5.9.GA
# -------------------------------------------------------------------------------------------------------------

ALTER TABLE floating_license_history drop foreign key FK_FLH_FLOATING_LICENSE_CONFIG_ID;

ALTER TABLE floating_license_history CHANGE fl_config_id floating_license_config_id bigint(20);

ALTER TABLE floating_license_history drop index FK_FLH_FLOATING_LICENSE_CONFIG_ID;

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.0.0.GA
# -------------------------------------------------------------------------------------------------------------

# -------------------------------------------------------------------------------------------------------------
# -- security_token
# -------------------------------------------------------------------------------------------------------------

CREATE TABLE security_token (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  token varchar(255) DEFAULT NULL,
  version_time datetime DEFAULT NULL,
  user_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  INDEX FK_ST_USER_ID (user_id)
) ENGINE=InnoDB;

ALTER TABLE security_token
	ADD CONSTRAINT FK_ST_USER_ID
	FOREIGN KEY (user_id)
	REFERENCES user_limas (id)
;

ALTER TABLE license ADD created_date datetime NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE license ADD modified_date datetime NOT NULL DEFAULT CURRENT_TIMESTAMP;

# -------------------------------------------------------------------------------------------------------------
# floating_license_config_history
# -------------------------------------------------------------------------------------------------------------


CREATE TABLE floating_license_config_history (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  floating_license_config_id bigint(20),
  available_for_checkout bit(1) NOT NULL,
  enabled bit(1) NOT NULL,
  expiration_date datetime DEFAULT NULL,
  maintenance_date datetime DEFAULT NULL,
  created_date datetime DEFAULT NULL,
  modified_date datetime DEFAULT NULL,
  max_checkout_time_in_hours int(11) NOT NULL,
  number_of_licenses int(11) NOT NULL,
  number_of_occupied_licenses int(11) NOT NULL,
  version_id bigint(20) NOT NULL,
  group_id bigint(20) NOT NULL,
  product_profile_id  bigint(20) NOT NULL,
  profile_role_id bigint(20) NOT NULL,
  created_by varchar(255) DEFAULT NULL,
  deleted_by varchar(255) DEFAULT NULL,
  feature_name varchar(255) NULL,
  feature_version varchar(255) NULL,  
  PRIMARY KEY (id)
)ENGINE=InnoDB;

ALTER TABLE floating_license_config ADD created_date datetime DEFAULT NOW();

ALTER TABLE floating_license_config ADD modified_date datetime DEFAULT NOW();

ALTER TABLE floating_license_config ADD system_user_id bigint(20) DEFAULT 4;

ALTER TABLE floating_license_config
	ADD CONSTRAINT FK_FLC_SYSTEM_USER
	FOREIGN KEY (system_user_id)
	REFERENCES system_user_limas (id)
	ON UPDATE CASCADE
;

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.0.1
# -------------------------------------------------------------------------------------------------------------

CREATE TABLE license_history (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  license_id bigint(20),
  enabled bit(1) NOT NULL,
  hardware_id varchar(255) DEFAULT NULL,
  contact varchar(255) DEFAULT NULL,
  email varchar(255) NOT NULL,
  expiration_date datetime DEFAULT NULL,
  maintenance_date datetime DEFAULT NULL,
  created_date datetime DEFAULT NULL,
  modified_date datetime DEFAULT NULL,
  group_name varchar(255) DEFAULT NULL,
  product_profile_name varchar(255) DEFAULT NULL,
  profile_role_name varchar(255) DEFAULT NULL,
  feature_name varchar(255) DEFAULT NULL,
  feature_version varchar(255) DEFAULT NULL,
  PRIMARY KEY (id)
)ENGINE=InnoDB;


ALTER TABLE floating_license_config_history CHANGE COLUMN group_id group_name varchar(255) DEFAULT NULL;
ALTER TABLE floating_license_config_history CHANGE COLUMN product_profile_id product_profile_name varchar(255) DEFAULT NULL;
ALTER TABLE floating_license_config_history CHANGE COLUMN profile_role_id profile_role_name varchar(255) DEFAULT NULL;

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.0.3
# -------------------------------------------------------------------------------------------------------------

ALTER TABLE license_history ADD COLUMN deleted_on datetime DEFAULT NULL;

ALTER TABLE floating_license_history
ADD COLUMN contact VARCHAR(255) DEFAULT NULL AFTER hardware_id;

ALTER TABLE floating_license_history
ADD COLUMN email VARCHAR(255) DEFAULT NULL AFTER contact;

ALTER TABLE floating_license_history
ADD COLUMN product_profile_name VARCHAR(255) DEFAULT NULL AFTER user_id;

ALTER TABLE floating_license_history
ADD COLUMN profile_role_name VARCHAR(255) DEFAULT NULL AFTER product_profile_name;

ALTER TABLE floating_license_history
ADD COLUMN feature_name VARCHAR(255) DEFAULT NULL AFTER profile_role_name;

ALTER TABLE floating_license_history
ADD COLUMN feature_version VARCHAR(255) DEFAULT NULL AFTER feature_name;

----------------------------------------------------------------------------------------------------------------------
-- *************** Do this only if there are existing floating license history in the table ************* - start
---------------------------------------------------------------------------------------------------------------------

#-----------------------------
# -- product_profile name
#-----------------------------

SET SQL_SAFE_UPDATES = 0;

#-----------------------------
# -- product_profile name
#-----------------------------

UPDATE floating_license_history as flh
inner join product_profile pp on flh.product_profile_id = pp.id
SET flh.product_profile_name = pp.name
where pp.id = flh.product_profile_id;

#-----------------------------
# -- profile_role name
#-----------------------------

UPDATE floating_license_history as flh
inner join profile_role pr on flh.profile_role_id = pr.id
SET flh.profile_role_name = pr.name
where pr.id = flh.profile_role_id;

#-----------------------------
# -- userinfo contact/email
#-----------------------------

update floating_license_history as flh
inner join user_limas ul on flh.user_id = ul.id
set flh.contact = ul.contact,
    flh.email = ul.email
where ul.id = flh.user_id;

#-----------------------------
#-- feature name
#-----------------------------

UPDATE floating_license_history as flh
inner join product_profle_feature_join ppf on flh.product_profile_id = ppf.product_profile_id
inner join feature f on ppf.feature_id = f.id
SET flh.feature_name = f.name
where ppf.product_profile_id = flh.product_profile_id;

#-----------------------------
# -- feature version
#-----------------------------

UPDATE floating_license_history as flh
inner join product_profle_feature_join ppf on flh.product_profile_id = ppf.product_profile_id
inner join feature f on ppf.feature_id = f.id
inner join feature_version fv ON f.id = fv.feature_id
SET flh.feature_version = fv.feature_version
where ppf.product_profile_id = flh.product_profile_id;


SET SQL_SAFE_UPDATES = 1;

----------------------------------------------------------------------------------------------------------------------
-- *************** Do this only if there are existing floating license history in the table ************* - end
---------------------------------------------------------------------------------------------------------------------

alter table floating_license_history drop foreign key FK_FLH_PRODUCT_PROFILE_ID;
alter table floating_license_history drop foreign key FK_FLH_PROFILE_ROLE_ID;
alter table floating_license_history drop foreign key FK_FLH_USER_ID;

ALTER TABLE floating_license_history
DROP COLUMN product_profile_id,
DROP COLUMN profile_role_id;

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.0.4
# -------------------------------------------------------------------------------------------------------------

# -------------------------------------------------------------------------------------------------------------
# reports_config
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS reports_config;

CREATE TABLE reports_config (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  is_system_user_authorized bit(1) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# license_ping_back_time
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS license_ping_back_time;

CREATE TABLE license_ping_back_time (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  pingback_time int(11) NOT NULL,
  product_profile_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  INDEX FK_PR_PRODUCT_PROFILE_ID (product_profile_id)
) ENGINE=InnoDB;

ALTER TABLE license_ping_back_time
	ADD CONSTRAINT FK_PR_PRODUCT_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
;

ALTER TABLE product_profile ADD is_pingback_time_enabled bit(1) NOT NULL DEFAULT 0;

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.1.0
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS gdpr_consent;

CREATE TABLE gdpr_consent (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  status smallint(6) NOT NULL DEFAULT 0,
  version_time datetime DEFAULT NULL,
  user_id bigint(20) DEFAULT NULL,
  comments varchar(255) DEFAULT NULL,
  PRIMARY KEY (id),
  INDEX FK_GDPR_USER_ID (user_id)
) ENGINE=InnoDB;

DROP TABLE IF EXISTS gdpr_config;

CREATE TABLE gdpr_config (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  is_gdpr_compliance_required bit(1) NOT NULL,
  gdpr_license mediumtext,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

ALTER TABLE license_request ADD COLUMN gdpr_consent_status smallint NOT NULL DEFAULT 0;

ALTER TABLE gdpr_consent ADD CONSTRAINT FK_GDPR_USER_ID FOREIGN KEY (user_id) REFERENCES user_limas (id);

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.4.0
# -------------------------------------------------------------------------------------------------------------

ALTER TABLE floating_license CHANGE fl_config_id fl_config_id bigint(20) NOT NULL;

ALTER TABLE user_limas ADD COLUMN delivery_note VARCHAR(255);

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.9.0
# -------------------------------------------------------------------------------------------------------------

# -------------------------------------------------------------------------------------------------------------
#  customer_group_join
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS customer_group_join;

CREATE TABLE customer_group_join (
  customer_id bigint(20) NOT NULL,
  group_id bigint(20) NOT NULL,
  PRIMARY KEY (customer_id,group_id),
  INDEX FK_CUST_GRP_JOIN_GROUP_ID (group_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# customer_config_group_join
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS customer_config_group_join;

CREATE TABLE customer_config_group_join (
  customer_config_id bigint(20) NOT NULL,
  group_id bigint(20) NOT NULL,
  PRIMARY KEY (customer_config_id,group_id)  
) ENGINE=InnoDB;

ALTER TABLE customer_group_join
	ADD CONSTRAINT FK_CGJ_JOIN_CUSTOMER_ID
	FOREIGN KEY (customer_id)
	REFERENCES customer (id)
;

ALTER TABLE customer_group_join
	ADD CONSTRAINT FK_CGJ_JOIN_GROUP_ID
	FOREIGN KEY (group_id)
	REFERENCES user_group (id)
;

insert into customer_group_join(customer_id,group_id) select id,user_group_id from customer;

insert into customer_config_group_join(customer_config_id,group_id) select id,user_group_id from customer_config;

ALTER TABLE customer DROP FOREIGN KEY FK_CUS_GROUP_ID;

ALTER TABLE customer DROP COLUMN user_group_id;

ALTER TABLE customer_config DROP COLUMN user_group_id;

ALTER TABLE customer_config MODIFY customer_license longtext;

# -------------------------------------------------------------------------------------------------------------
# standard_license_config
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS standard_license_config;

CREATE TABLE standard_license_config (
  id bigint(20) NOT NULL AUTO_INCREMENT,  
  is_customer_config bit(1) NOT NULL,
  enabled bit(1) NOT NULL,
  expiration_date datetime DEFAULT NULL,
  maintenance_date datetime DEFAULT NULL,
  created_date datetime DEFAULT NULL,
  modified_date datetime DEFAULT NULL, 
  number_of_licenses int(11) NOT NULL,
  number_of_occupied_licenses int(11) NOT NULL,
  version_id bigint(20) NOT NULL, 
  customer_config_id bigint(20) DEFAULT NULL,
  customer_id bigint(20) DEFAULT NULL,
  product_profile_id bigint(20) DEFAULT NULL,
  profile_role_id bigint(20) DEFAULT NULL, 
  system_user_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  INDEX FK_CUSTOMER_CONFIG_ID (customer_config_id),
  INDEX FK_CUSTOMER_ID (customer_id),
  INDEX FK_SLC_PRODUCT_PROFILE_ID (product_profile_id),
  INDEX FK_SLC_PROFILE_ROLE_ID (profile_role_id),   
  INDEX FK_SLC_SYSTEM_USER (system_user_id)
) ENGINE=InnoDB;

ALTER TABLE standard_license_config
	ADD CONSTRAINT FK_CUSTOMER_CONFIG_ID
	FOREIGN KEY (customer_config_id)
	REFERENCES customer_config (id)
;

ALTER TABLE standard_license_config
	ADD CONSTRAINT FK_CUSTOMER_ID
	FOREIGN KEY (customer_id)
	REFERENCES customer (id)
;

ALTER TABLE standard_license_config
	ADD CONSTRAINT FK_SLC_PRODUCT_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
;

ALTER TABLE standard_license_config
	ADD CONSTRAINT FK_SLC_PROFILE_ROLE_ID
	FOREIGN KEY (profile_role_id)
	REFERENCES profile_role (id)
;

ALTER TABLE standard_license_config
	ADD CONSTRAINT FK_SLC_SYSTEM_USER_ID
	FOREIGN KEY (system_user_id)
	REFERENCES system_user_limas (id)
;

ALTER TABLE customer ADD COLUMN is_manipulated bit(1) NOT NULL;

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.10.0
# -------------------------------------------------------------------------------------------------------------

ALTER TABLE key_pair ADD COLUMN keyUID varchar(255) DEFAULT NULL;
ALTER TABLE key_pair ADD COLUMN active bit(1) DEFAULT 1;

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.11.0
# -------------------------------------------------------------------------------------------------------------

ALTER TABLE feature_version ADD COLUMN update_comment varchar(255) DEFAULT NULL;

CREATE TABLE password_reset_token (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  token_string varchar(255) DEFAULT NULL,
  email varchar(255) NOT NULL,
  created_date datetime DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.11.2
# -------------------------------------------------------------------------------------------------------------

# -------------------------------------------------------------------------------------------------------------
# update_report_history
# -------------------------------------------------------------------------------------------------------------

CREATE TABLE update_report_history (
	id bigint(20) not null AUTO_INCREMENT,
    `user` varchar(255) DEFAULT NULL,
    feature_id varchar(255) DEFAULT NULL,
    feature_version varchar(255) DEFAULT NULL,
    hardware_id varchar(255) DEFAULT NULL,
    `status` bit(1) DEFAULT 0,
    `type` varchar(255) DEFAULT NULL,
    created_time datetime DEFAULT NULL,
	cause_of_failure varchar(255) DEFAULT NULL,
    comments varchar(255) DEFAULT NULL,
    system_user_id varchar(255) DEFAULT NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.11.7
# -------------------------------------------------------------------------------------------------------------
ALTER TABLE feature MODIFY COLUMN version_time datetime(6);
ALTER TABLE user_limas MODIFY COLUMN version_time datetime(6);
ALTER TABLE security_token MODIFY COLUMN version_time datetime(6);
ALTER TABLE gdpr_consent MODIFY COLUMN version_time datetime(6);

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.12.1
# -------------------------------------------------------------------------------------------------------------

ALTER TABLE feature_version MODIFY COLUMN update_comment LONGTEXT;
# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.x.x
# -------------------------------------------------------------------------------------------------------------
-- Changes for 2.13.12 to resolved pentest issue
-------------------------------------------------------------------------------------------------------------
ALTER TABLE email_config
DROP COLUMN smtp_server,
DROP COLUMN smtp_account_name,
DROP COLUMN smtp_account_password,
DROP COLUMN sender_adress;
