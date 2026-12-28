# -------------------------------------------------------------------------------------------------------------
# Initial Schema for MySQL database - Limas 2.0
# -------------------------------------------------------------------------------------------------------------

# -------------------------------------------------------------------------------------------------------------
# access_level
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS access_level;

CREATE TABLE access_level (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  access_level_id bigint(20) NOT NULL,
  access_level_name varchar(255) DEFAULT NULL,
  feature_id bigint(20) DEFAULT NULL,
  version int(11) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY UK_AC_LE_ID_NAME_FEAT_ID (access_level_name,access_level_id,feature_id),
  UNIQUE KEY UK_AC_LE_ID_FEAT_ID (access_level_id,feature_id),
  UNIQUE KEY UK_AC_LE_NAME_FEAT_ID (access_level_name,feature_id),
  INDEX FK_AL_FEATURE_ID (feature_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# customer
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS customer;

CREATE TABLE customer (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  customer_license varchar(255) DEFAULT NULL,
  is_full_license bit(1) NOT NULL,
  is_hybrid bit(1) NOT NULL,
  is_standard bit(1) NOT NULL,
  is_manipulated bit(1) NOT NULL,
  name varchar(255) DEFAULT NULL,
  server_hardware_id varchar(255) DEFAULT NULL,
  system_user_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY UK_CUSTOMER_NAME (name),
  UNIQUE KEY UK_SERVER_HARDWARE_ID (server_hardware_id),
  INDEX FK_CUS_USER_ID (system_user_id) 
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
#  customer_group_join
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS customer_group_join;

CREATE TABLE customer_group_join (
  customer_id bigint(20) NOT NULL,
  group_id bigint(20) NOT NULL,
  PRIMARY KEY (customer_id, group_id),
  INDEX FK_CUST_GRP_JOIN_GROUP_ID (group_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# customer_config
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS customer_config;

CREATE TABLE customer_config (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  customer_license longtext,
  is_full_license bit(1) NOT NULL,
  is_hybrid bit(1) NOT NULL,
  is_standard bit(1) NOT NULL,
  name varchar(255) DEFAULT NULL,
  server_hardware_id varchar(255) DEFAULT NULL,
  system_user_id bigint(20) NOT NULL, 
  PRIMARY KEY (id),
  UNIQUE KEY UK_CUSTOMER_CONFIG_NAME (name),
  UNIQUE KEY UK_CUSTOMER_CONFIG_SERVER_HARDWARE_ID (server_hardware_id)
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

# -------------------------------------------------------------------------------------------------------------
# email_config
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS email_config;

CREATE TABLE email_config (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  sender_adress varchar(255) DEFAULT NULL,
  smtp_account_name varchar(255) DEFAULT NULL,
  smtp_account_password varchar(255) DEFAULT NULL,
  smtp_server varchar(255) DEFAULT NULL,
  smtp_server_authentication bit(1) NOT NULL,
  smtp_server_port bigint(20) NOT NULL,
  smtp_server_ssl_tls bit(1) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# feature
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS feature;

CREATE TABLE feature (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  is_customer_config bit(1) NOT NULL,
  name varchar(255) NOT NULL,
  string_id varchar(255) NOT NULL,
  version_time datetime(6) DEFAULT NULL,
  parent_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY UK_F_NAME_ID (name,string_id),
  UNIQUE KEY UK_F_NAME (name),
  UNIQUE KEY UK_F_ID (string_id),
  INDEX FK_F_PARENT_ID (parent_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# feature_version
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS feature_version;

CREATE TABLE feature_version (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  feature_id bigint(20) DEFAULT NULL,
  feature_version varchar(255) DEFAULT NULL,
  is_data_update bit(1) NOT NULL,
  update_file_reference varchar(255) DEFAULT NULL,
  update_comment longtext DEFAULT NULL,
  version bigint(20) NOT NULL,
  system_user_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY UK_FV_VERSION_FEATURE_ID (feature_version,feature_id),
  INDEX FK_SYSTEM_USER (system_user_id),
  INDEX FK_FV_FEATURE_ID (feature_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# floating_license
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS floating_license;

CREATE TABLE floating_license (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  created_on datetime DEFAULT NULL,
  enabled bit(1) NOT NULL,
  expiring_on datetime DEFAULT NULL,
  fl_config_id bigint(20) NOT NULL,
  hardware_id varchar(255) DEFAULT NULL,
  user_id bigint(20) NOT NULL,
  product_profile_id bigint(20) DEFAULT NULL,
  profile_role_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  INDEX FK_FL_PRODUCT_PROFILE_ID (product_profile_id),
  INDEX FK_FL_PROFILE_ROLE_ID (profile_role_id),
  INDEX FK_FL_FLOATING_LICENSE_CONFIG_ID (fl_config_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# floating_license_checkout_config
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS floating_license_checkout_config;

CREATE TABLE floating_license_checkout_config (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  checkout_time int(11) NOT NULL,
  fl_config_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  INDEX FK_FL_CONFIG_ID (fl_config_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# floating_license_config
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS floating_license_config;

CREATE TABLE floating_license_config (
  id bigint(20) NOT NULL AUTO_INCREMENT,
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
  group_id bigint(20) DEFAULT NULL,
  product_profile_id bigint(20) DEFAULT NULL,
  profile_role_id bigint(20) DEFAULT NULL, 
  system_user_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  INDEX FK_FLC_PRODUCT_PROFILE_ID (product_profile_id),
  INDEX FK_FLC_PROFILE_ROLE_ID (profile_role_id),
  INDEX FK_GROUP_ID (group_id),
  INDEX FK_FLC_SYSTEM_USER (system_user_id)
) ENGINE=InnoDB;


# -------------------------------------------------------------------------------------------------------------
# floating_license_config_history
# -------------------------------------------------------------------------------------------------------------


DROP TABLE IF EXISTS floating_license_config_history;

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
  group_name varchar(255) DEFAULT NULL,
  product_profile_name varchar(255) DEFAULT NULL,
  profile_role_name varchar(255) DEFAULT NULL,
  created_by varchar(255) DEFAULT NULL,
  deleted_by varchar(255) DEFAULT NULL,
  feature_name varchar(255) DEFAULT NULL,
  feature_version varchar(255) DEFAULT NULL,
  PRIMARY KEY (id)
)ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# hardware_id
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS hardware_id;

CREATE TABLE hardware_id (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  details varchar(255) DEFAULT NULL,
  hardware_id_string varchar(255) DEFAULT NULL,
  user_id bigint(20) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY UK_HD_ID_USER_ID (hardware_id_string,user_id),
  INDEX FK_HD_USER_ID (user_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# key_pair
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS key_pair;

CREATE TABLE key_pair (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  name varchar(255) DEFAULT NULL,
  private_key varchar(255) DEFAULT NULL,
  public_key varchar(255) DEFAULT NULL,
  active bit(1) DEFAULT 1,
  keyUID varchar(255) DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# license
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS license;

CREATE TABLE license (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  enabled bit(1) NOT NULL,
  expiration_date datetime DEFAULT NULL,
  maintenance_date datetime DEFAULT NULL,
  created_date datetime DEFAULT NULL,
  modified_date datetime DEFAULT NULL,
  hardware_id bigint(20) DEFAULT NULL,
  product_profile_id bigint(20) DEFAULT NULL,
  profile_role_id bigint(20) DEFAULT NULL,
  user_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  INDEX FK_HARDWARE_ID (hardware_id),
  INDEX FK_PRODUCT_PROFILE_ID (product_profile_id),
  INDEX FK_PROFILE_ROLE_ID (profile_role_id),
  INDEX FK_USER_ID (user_id)
) ENGINE=InnoDB;


# -------------------------------------------------------------------------------------------------------------
# license history
# -------------------------------------------------------------------------------------------------------------
DROP TABLE IF EXISTS license_history;

CREATE TABLE license_history (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  license_id bigint(20),
  enabled bit(1) NOT NULL,
  hardware_id varchar(255) DEFAULT NULL,
  contact varchar(255) DEFAULT NULL,
  email varchar(255) NULL,
  expiration_date datetime DEFAULT NULL,
  maintenance_date datetime DEFAULT NULL,
  created_date datetime DEFAULT NULL,
  modified_date datetime DEFAULT NULL,
  deleted_on datetime DEFAULT NULL,
  group_name varchar(255) DEFAULT NULL,
  product_profile_name varchar(255) DEFAULT NULL,
  profile_role_name varchar(255) DEFAULT NULL,
  feature_name varchar(255) DEFAULT NULL,
  feature_version varchar(255) DEFAULT NULL,
  PRIMARY KEY (id)
)ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# license_request
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS license_request;

CREATE TABLE license_request (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  company varchar(255) DEFAULT NULL,
  contact varchar(255) DEFAULT NULL,
  email varchar(255) DEFAULT NULL,
  enabled bit(1) NOT NULL,
  feature_name varchar(255) DEFAULT NULL,
  feature_version varchar(255) DEFAULT NULL,
  first_name varchar(255) DEFAULT NULL,
  hardware_id varchar(255) DEFAULT NULL,
  last_name varchar(255) DEFAULT NULL,
  local varchar(255) DEFAULT NULL,
  order_number varchar(255) DEFAULT NULL,
  other_request_comments varchar(255) DEFAULT NULL,
  password varchar(255) DEFAULT NULL,
  processed_on datetime DEFAULT NULL,
  reasonof_request int(11) NOT NULL,
  received_on datetime DEFAULT NULL,
  user_name varchar(255) DEFAULT NULL,
  system_user_id bigint(20) DEFAULT NULL,
  gdpr_consent_status smallint(6) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  INDEX FK_LI_SYSTEM_USER (system_user_id)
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

# -------------------------------------------------------------------------------------------------------------
# product_profile
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS product_profile;

CREATE TABLE product_profile (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  is_customer_config bit(1) NOT NULL,
  name varchar(255) NOT NULL,
  version int(11) NOT NULL,
  is_pingback_time_enabled bit(1) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY UK_PP_NAME (name)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# product_profle_feature_join
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS product_profle_feature_join;

CREATE TABLE product_profle_feature_join (
  product_profile_id bigint(20) NOT NULL,
  feature_id bigint(20) NOT NULL,
  PRIMARY KEY (product_profile_id,feature_id),
  INDEX FK_PR_FE_JOIN_FEATURE_ID (feature_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# profile_authorization
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS profile_authorization;

CREATE TABLE profile_authorization (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  access_level_id bigint(20) NOT NULL,
  feature_id bigint(20) NOT NULL,
  feature_version_id bigint(20) NOT NULL,
  product_profile_id bigint(20) DEFAULT NULL,
  profile_role_id bigint(20) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY UK_PROF_AUTH_ALL (product_profile_id,profile_role_id,feature_id,feature_version_id,access_level_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# profile_role
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS profile_role;

CREATE TABLE profile_role (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  name varchar(255) DEFAULT NULL,
  product_profile_id bigint(20) DEFAULT NULL,
  value int(11) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY UK_PR_NAME_VALUE_PROFILE_ID (name,value,product_profile_id),
  UNIQUE KEY UK_PR_VALUE_PROFILE_ID (value,product_profile_id),
  UNIQUE KEY UK_PR_NAME_PROFILE_ID (name,product_profile_id),
  INDEX FK_PR_PROFILE_ID (product_profile_id)
) ENGINE=InnoDB;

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

# -------------------------------------------------------------------------------------------------------------
# system_user_limas
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS system_user_limas;

CREATE TABLE system_user_limas (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  company varchar(255) DEFAULT NULL,
  contact varchar(255) DEFAULT NULL,
  email varchar(255) DEFAULT NULL,
  enabled bit(1) NOT NULL,
  first_name varchar(255) DEFAULT NULL,
  is_customer_config bit(1) NOT NULL,
  is_default bit(1) NOT NULL,
  is_private bit(1) NOT NULL,
  last_name varchar(255) DEFAULT NULL,
  local varchar(255) DEFAULT NULL,
  password varchar(255) DEFAULT NULL,
  user_name varchar(255) DEFAULT NULL,
  system_user_role_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY UK_SU_USR_NAME (user_name),
  INDEX FK_SU_ROLE_ID (system_user_role_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# system_user_limas_group_join
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS system_user_limas_group_join;

CREATE TABLE system_user_limas_group_join (
  system_user_limas_id bigint(20) NOT NULL,
  group_id bigint(20) NOT NULL,
  PRIMARY KEY (system_user_limas_id,group_id),
  INDEX FK_SU_PP_JOIN_PROFILE_ID (group_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# system_user_limas_product_profile_join
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS system_user_limas_product_profile_join;

CREATE TABLE system_user_limas_product_profile_join (
  system_user_limas_id bigint(20) NOT NULL,
  product_profile_id bigint(20) NOT NULL,
  PRIMARY KEY (system_user_limas_id,product_profile_id),
  INDEX FK_SU_PP_JOIN_PROFILE_ID (product_profile_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# system_user_role
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS system_user_role;

CREATE TABLE system_user_role (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  name varchar(255) DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# update_config
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS update_config;

CREATE TABLE update_config (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  application_sub_directory varchar(255) DEFAULT NULL,
  data_sub_directory varchar(255) DEFAULT NULL,
  directory varchar(255) DEFAULT NULL,
  is_squirrel_update_server bit(1) NOT NULL,
  repository_type VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# user_group
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS user_group;

CREATE TABLE user_group (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  comment varchar(255) DEFAULT NULL,
  enabled bit(1) NOT NULL,
  is_customer_config bit(1) NOT NULL,
  name varchar(255) NOT NULL,
  parent_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY UK_GROUP_NAME (name),
  INDEX FK_UG_PARENT_ID (parent_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# user_limas
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS user_limas;

CREATE TABLE user_limas (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  client_id varchar(255) NOT NULL,
  company varchar(255) NOT NULL,
  contact varchar(255) DEFAULT NULL,
  email varchar(255) NOT NULL,
  enabled bit(1) NOT NULL,
  first_name varchar(255) NOT NULL,
  last_name varchar(255) NOT NULL,
  local varchar(255) DEFAULT NULL,
  password varchar(255) NOT NULL,
  version_time datetime(6) DEFAULT NULL,
  group_id bigint(20) NOT NULL,
  delivery_note VARCHAR(255),
  PRIMARY KEY (id),
  UNIQUE KEY UK_US_EM_CL_ID (email,client_id),
  INDEX user_index_email (email),
  INDEX user_index_clientId (client_id),
  INDEX FK_U_GROUP_ID (group_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# floating_license_history
# -------------------------------------------------------------------------------------------------------------

CREATE TABLE floating_license_history (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  created_on datetime DEFAULT NULL,
  enabled bit(1) NOT NULL,
  expiring_on datetime DEFAULT NULL,
  deleted_on datetime DEFAULT NULL,
  floating_license_config_id BIGINT DEFAULT NULL,
  hardware_id varchar(255) DEFAULT NULL,
  contact varchar(255) DEFAULT NULL,
  email varchar(255) DEFAULT NULL,
  user_id bigint(20) NOT NULL,
  product_profile_name varchar(255) DEFAULT NULL,
  profile_role_name varchar(255) DEFAULT NULL,
  feature_name varchar(255) DEFAULT NULL,
  feature_version varchar(255) DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# update_report
# -------------------------------------------------------------------------------------------------------------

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
# security_token
# -------------------------------------------------------------------------------------------------------------

CREATE TABLE security_token (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  token varchar(255) DEFAULT NULL,
  version_time datetime(6) DEFAULT NULL,
  user_id bigint(20) DEFAULT NULL,
  PRIMARY KEY (id),
  INDEX FK_ST_USER_ID (user_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# gdpr_config
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS gdpr_config;

CREATE TABLE gdpr_config (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  is_gdpr_compliance_required bit(1) NOT NULL,
  gdpr_license mediumtext,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# gdpr_consent
# -------------------------------------------------------------------------------------------------------------

DROP TABLE IF EXISTS gdpr_consent;

CREATE TABLE gdpr_consent (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  status smallint(6) NOT NULL DEFAULT 0,
  version_time datetime(6) DEFAULT NULL,
  user_id bigint(20) DEFAULT NULL,
  comments varchar(255) DEFAULT NULL,
  PRIMARY KEY (id),
  INDEX FK_GDPR_USER_ID (user_id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# password_reset_token
# -------------------------------------------------------------------------------------------------------------

CREATE TABLE password_reset_token (
  id bigint(20) NOT NULL AUTO_INCREMENT,
  token_string varchar(255) DEFAULT NULL,
  email varchar(255) NOT NULL,
  created_date datetime DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

# -------------------------------------------------------------------------------------------------------------
# Foreign keys
# -------------------------------------------------------------------------------------------------------------


ALTER TABLE access_level
	ADD CONSTRAINT FK_AL_FEATURE_ID
	FOREIGN KEY (feature_id)
	REFERENCES feature (id)
	ON UPDATE CASCADE
;

ALTER TABLE customer
	ADD CONSTRAINT FK_CUS_USER_ID
	FOREIGN KEY (system_user_id)
	REFERENCES system_user_limas (id)
	ON UPDATE CASCADE
;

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

ALTER TABLE feature
	ADD CONSTRAINT FK_F_PARENT_ID
	FOREIGN KEY (parent_id)
	REFERENCES feature (id)
	ON DELETE CASCADE
;

ALTER TABLE feature_version
	ADD CONSTRAINT FK_SYSTEM_USER
	FOREIGN KEY (system_user_id)
	REFERENCES system_user_limas (id)
	ON UPDATE CASCADE
	ON DELETE CASCADE
;

ALTER TABLE feature_version
	ADD CONSTRAINT FK_FV_FEATURE_ID
	FOREIGN KEY (feature_id)
	REFERENCES feature (id)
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

ALTER TABLE floating_license
	ADD CONSTRAINT FK_FL_FLOATING_LICENSE_CONFIG_ID
	FOREIGN KEY (fl_config_id)
	REFERENCES floating_license_config (id)
	ON UPDATE CASCADE
;

ALTER TABLE floating_license_checkout_config
	ADD CONSTRAINT FK_FL_CONFIG_ID
	FOREIGN KEY (fl_config_id)
	REFERENCES floating_license_config (id)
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

ALTER TABLE floating_license_config
	ADD CONSTRAINT FK_GROUP_ID
	FOREIGN KEY (group_id)
	REFERENCES user_group (id)
	ON UPDATE CASCADE
;

ALTER TABLE floating_license_config
	ADD CONSTRAINT FK_FLC_SYSTEM_USER
	FOREIGN KEY (system_user_id)
	REFERENCES system_user_limas (id)
	ON UPDATE CASCADE
;

ALTER TABLE hardware_id
	ADD CONSTRAINT FK_HD_USER_ID
	FOREIGN KEY (user_id)
	REFERENCES user_limas (id)
	ON UPDATE CASCADE
	ON DELETE CASCADE
;

ALTER TABLE license
	ADD CONSTRAINT FK_HARDWARE_ID
	FOREIGN KEY (hardware_id)
	REFERENCES hardware_id (id)
	ON UPDATE CASCADE
	ON DELETE CASCADE
;

ALTER TABLE license
	ADD CONSTRAINT FK_PRODUCT_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
	ON UPDATE CASCADE
;

ALTER TABLE license
	ADD CONSTRAINT FK_PROFILE_ROLE_ID
	FOREIGN KEY (profile_role_id)
	REFERENCES profile_role (id)
	ON UPDATE CASCADE
;

ALTER TABLE license
	ADD CONSTRAINT FK_USER_ID
	FOREIGN KEY (user_id)
	REFERENCES user_limas (id)
;

ALTER TABLE license_request
	ADD CONSTRAINT FK_LI_SYSTEM_USER
	FOREIGN KEY (system_user_id)
	REFERENCES system_user_limas (id)
;

ALTER TABLE license_ping_back_time
	ADD CONSTRAINT FK_PR_PRODUCT_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
;

ALTER TABLE product_profle_feature_join
	ADD CONSTRAINT FK_PR_FE_JOIN_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
;

ALTER TABLE product_profle_feature_join
	ADD CONSTRAINT FK_PR_FE_JOIN_FEATURE_ID
	FOREIGN KEY (feature_id)
	REFERENCES feature (id)
;

ALTER TABLE profile_authorization
	ADD CONSTRAINT FK_PA_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
;

ALTER TABLE profile_role
	ADD CONSTRAINT FK_PR_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
;

ALTER TABLE system_user_limas
	ADD CONSTRAINT FK_SU_ROLE_ID
	FOREIGN KEY (system_user_role_id)
	REFERENCES system_user_role (id)
;

ALTER TABLE system_user_limas_group_join
	ADD CONSTRAINT FK_SUGJ_USER_ID
	FOREIGN KEY (system_user_limas_id)
	REFERENCES system_user_limas (id)
;

ALTER TABLE system_user_limas_group_join
	ADD CONSTRAINT FK_SUGJ_GROUP_ID
	FOREIGN KEY (group_id)
	REFERENCES user_group (id)
;

ALTER TABLE system_user_limas_product_profile_join
	ADD CONSTRAINT FK_SU_PP_JOIN_USER_ID
	FOREIGN KEY (system_user_limas_id)
	REFERENCES system_user_limas (id)
;

ALTER TABLE system_user_limas_product_profile_join
	ADD CONSTRAINT FK_SU_PP_JOIN_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
;

ALTER TABLE user_group
	ADD CONSTRAINT FK_UG_PARENT_ID
	FOREIGN KEY (parent_id)
	REFERENCES user_group (id)
	ON UPDATE CASCADE
	ON DELETE CASCADE
;

ALTER TABLE user_limas
	ADD CONSTRAINT FK_U_GROUP_ID
	FOREIGN KEY (group_id)
	REFERENCES user_group (id)
	ON UPDATE CASCADE
	ON DELETE CASCADE
;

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

ALTER TABLE security_token
	ADD CONSTRAINT FK_ST_USER_ID
	FOREIGN KEY (user_id)
	REFERENCES user_limas (id)
;

ALTER TABLE gdpr_consent
	ADD CONSTRAINT FK_GDPR_USER_ID
	FOREIGN KEY (user_id)
	REFERENCES user_limas (id)
;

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
