---------------------------------------------------------------------------------------------------------------
-- Initial Schema for MSSQL database - Limas 2.0
---------------------------------------------------------------------------------------------------------------

---------------------------------------------------------------------------------------------------------------
-- access_level
---------------------------------------------------------------------------------------------------------------

CREATE TABLE access_level (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  access_level_id [numeric](19, 0) NOT NULL,
  access_level_name VARCHAR(255) NULL,
  feature_id [numeric](19, 0) NULL,
  version INT NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT UK_AC_LE_ID_NAME_FEAT_ID UNIQUE (access_level_name,access_level_id,feature_id),
  CONSTRAINT UK_AC_LE_ID_FEAT_ID UNIQUE (access_level_id,feature_id),
  CONSTRAINT UK_AC_LE_NAME_FEAT_ID UNIQUE (access_level_name,feature_id)
);

---------------------------------------------------------------------------------------------------------------
-- customer
---------------------------------------------------------------------------------------------------------------

CREATE TABLE customer (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  customer_license varchar(255) NULL,
  is_full_license bit NOT NULL,
  is_hybrid bit NOT NULL,
  is_standard bit NOT NULL,
  is_manipulated bit NOT NULL,
  name varchar(255) NULL,
  server_hardware_id varchar(255) NULL,
  system_user_id [numeric](19, 0) NULL,  
  PRIMARY KEY (id),
  CONSTRAINT UK_CUSTOMER_NAME UNIQUE (name),
  CONSTRAINT UK_SERVER_HARDWARE_ID UNIQUE (server_hardware_id)
);

---------------------------------------------------------------------------------------------------------------
-- customer_group_join
---------------------------------------------------------------------------------------------------------------

CREATE TABLE customer_group_join (
  customer_id [numeric](19, 0) NOT NULL,
  group_id [numeric](19, 0) NOT NULL,
  PRIMARY KEY (customer_id,group_id)  
);

---------------------------------------------------------------------------------------------------------------
-- customer_config
---------------------------------------------------------------------------------------------------------------

CREATE TABLE customer_config (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  customer_license text,
  is_full_license bit NOT NULL,
  is_hybrid bit NOT NULL,
  is_standard bit NOT NULL,
  name varchar(255) NULL,
  server_hardware_id varchar(255) DEFAULT NULL,
  system_user_id [numeric](19, 0) NOT NULL, 
  PRIMARY KEY (id),
  CONSTRAINT UK_CUSTOMER_CONFIG_NAME UNIQUE (name),
  CONSTRAINT UK_CUSTOMER_CONFIG_SERVER_HARDWARE_ID UNIQUE (server_hardware_id)
);

---------------------------------------------------------------------------------------------------------------
-- customer_config_group_join
---------------------------------------------------------------------------------------------------------------

CREATE TABLE customer_config_group_join (
  customer_config_id [numeric](19, 0) NOT NULL,
  group_id [numeric](19, 0) NOT NULL,
  PRIMARY KEY (customer_config_id,group_id)  
);
---------------------------------------------------------------------------------------------------------------
-- email_config
---------------------------------------------------------------------------------------------------------------

CREATE TABLE email_config (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  sender_adress varchar(255) NULL,
  smtp_account_name varchar(255) NULL,
  smtp_account_password varchar(255) NULL,
  smtp_server varchar(255) NULL,
  smtp_server_authentication bit NOT NULL,
  smtp_server_port [numeric](19, 0) NOT NULL,
  smtp_server_ssl_tls bit NOT NULL,
  PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- feature
---------------------------------------------------------------------------------------------------------------

CREATE TABLE feature (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  is_customer_config bit NOT NULL,
  name varchar(255) NOT NULL,
  string_id varchar(255) NOT NULL,
  version_time [datetime] NULL,
  parent_id [numeric](19, 0) NULL,
  PRIMARY KEY (id),
  CONSTRAINT UK_F_NAME_ID UNIQUE NONClUSTERED (name,string_id),
  CONSTRAINT UK_F_NAME UNIQUE NONClUSTERED (name),
  CONSTRAINT UK_F_ID UNIQUE NONClUSTERED (string_id)
);

ALTER TABLE feature WITH CHECK ADD CONSTRAINT FK_F_PARENT_ID FOREIGN KEY (parent_id) REFERENCES feature(id);

ALTER TABLE feature CHECK CONSTRAINT FK_F_PARENT_ID;

--------------------------------------------------------------------------------------------------------------
-- feature_version
---------------------------------------------------------------------------------------------------------------

CREATE TABLE feature_version (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  feature_id [numeric](19, 0) NULL,
  feature_version varchar(255) NULL,
  is_data_update bit NOT NULL,
  update_file_reference varchar(255) NULL,
  update_comment LONGTEXT NULL,
  version [numeric](19, 0) NOT NULL,
  system_user_id [numeric](19, 0) NULL,
  PRIMARY KEY (id),
  CONSTRAINT UK_FV_VERSION_FEATURE_ID UNIQUE NONClUSTERED (feature_version, feature_id)
);

---------------------------------------------------------------------------------------------------------------
-- floating_license
---------------------------------------------------------------------------------------------------------------

CREATE TABLE floating_license (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  created_on [datetime] NULL,
  enabled bit NOT NULL,
  expiring_on [datetime] NULL,
  fl_config_id [numeric](19, 0) NOT NULL,
  hardware_id varchar(255) NULL,
  user_id [numeric](19, 0) NOT NULL,
  product_profile_id [numeric](19, 0) NULL,
  profile_role_id [numeric](19, 0) NULL,
  PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- floating_license_checkout_config
---------------------------------------------------------------------------------------------------------------

CREATE TABLE floating_license_checkout_config (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  checkout_time INT NOT NULL,
  fl_config_id [numeric](19, 0) NULL,
  PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- floating_license_config
---------------------------------------------------------------------------------------------------------------

CREATE TABLE floating_license_config (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  available_for_checkout bit NOT NULL,
  enabled bit NOT NULL,
  expiration_date [datetime] NULL,
  maintenance_date [datetime] NULL,
  created_date [datetime] NULL,
  modified_date [datetime] NULL,
  max_checkout_time_in_hours INT NOT NULL,
  number_of_licenses INT NOT NULL,
  number_of_occupied_licenses INT NOT NULL,
  version_id [numeric](19, 0) NOT NULL,
  group_id [numeric](19, 0) NULL,
  product_profile_id [numeric](19, 0) NULL,
  profile_role_id [numeric](19, 0) NULL,
  system_user_id [numeric](19, 0) NULL,
  PRIMARY KEY (id)
);

-- -------------------------------------------------------------------------------------------------------------
-- floating_license_config_history
-- -------------------------------------------------------------------------------------------------------------

CREATE TABLE floating_license_config_history (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  floating_license_config_id [numeric](19, 0) NOT NULL,
  available_for_checkout bit NULL,
  enabled bit NOT NULL,
  expiration_date [datetime] NULL,
  maintenance_date [datetime] NULL,
  created_date [datetime] NULL,
  modified_date [datetime] NULL,
  max_checkout_time_in_hours INT NULL,
  number_of_licenses INT NULL,
  number_of_occupied_licenses INT NULL,
  version_id [numeric](19, 0) NULL,
  group_name varchar(255) NULL,
  product_profile_name varchar(255) NULL,
  profile_role_name varchar(255) NULL,  
  created_by varchar(255) NULL,
  deleted_by varchar(255) NULL,
  feature_name varchar(255) NULL,
  feature_version varchar(255) NULL,
  PRIMARY KEY (id)
);


---------------------------------------------------------------------------------------------------------------
-- hardware_id
---------------------------------------------------------------------------------------------------------------

CREATE TABLE hardware_id (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  details varchar(255) NULL,
  hardware_id_string varchar(255) NULL,
  user_id [numeric](19, 0) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT UK_HD_ID_USER_ID UNIQUE (hardware_id_string,user_id)
);

---------------------------------------------------------------------------------------------------------------
-- key_pair
---------------------------------------------------------------------------------------------------------------

CREATE TABLE key_pair (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  name varchar(255) NULL,
  private_key varchar(255) NULL,
  public_key varchar(255) NULL,
  active bit DEFAULT 1,
  keyUID varchar(255) DEFAULT NULL,
  PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- license
---------------------------------------------------------------------------------------------------------------

CREATE TABLE license (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  enabled bit NOT NULL,
  expiration_date [datetime] NULL,
  maintenance_date [datetime] NULL,
  created_date [datetime] NULL,
  modified_date [datetime] NULL,
  hardware_id [numeric](19, 0) NULL,
  product_profile_id [numeric](19, 0) NULL,
  profile_role_id [numeric](19, 0) NULL,
  user_id [numeric](19, 0) NULL,
  PRIMARY KEY (id)
);

-------------------------------------------------------------------------------------------------------------
-- license history
 -------------------------------------------------------------------------------------------------------------

CREATE TABLE license_history (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  license_id [numeric](19, 0) NOT NULL,
  enabled bit NOT NULL,
  hardware_id varchar(255) NULL,
  contact varchar(255) NULL,
  email varchar(255) NULL,
  expiration_date [datetime] NULL,
  maintenance_date [datetime] NULL,
  created_date [datetime] NULL ,
  modified_date [datetime] NULL,
  deleted_on [datetime] NULL,  
  group_name varchar(255) NULL,
  product_profile_name varchar(255) NULL,
  profile_role_name varchar(255) NULL,
  feature_name varchar(255) NULL,
  feature_version varchar(255) NULL,
  PRIMARY KEY (id)
);
---------------------------------------------------------------------------------------------------------------
-- license_request
---------------------------------------------------------------------------------------------------------------

CREATE TABLE license_request (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  company varchar(255) NULL,
  contact varchar(255) NULL,
  email varchar(255) NULL,
  enabled bit NOT NULL,
  feature_name varchar(255) NULL,
  feature_version varchar(255) NULL,
  first_name varchar(255) NULL,
  hardware_id varchar(255) NULL,
  last_name varchar(255) NULL,
  local varchar(255) NULL,
  order_number varchar(255) NULL,
  other_request_comments varchar(255) NULL,
  password varchar(255) NULL,
  processed_on [datetime] NULL,
  reasonof_request INT NOT NULL,
  received_on [datetime] NULL,
  user_name varchar(255) NULL,
  system_user_id [numeric](19, 0) NULL,
  gdpr_consent_status smallint NOT NULL DEFAULT 0,
  PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- license_ping_back_time
---------------------------------------------------------------------------------------------------------------

CREATE TABLE license_ping_back_time (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  pingback_time INT NOT NULL,
  product_profile_id [numeric](19, 0) NULL,
  PRIMARY KEY (id)
);
---------------------------------------------------------------------------------------------------------------
-- product_profile
---------------------------------------------------------------------------------------------------------------

CREATE TABLE product_profile (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  is_customer_config bit NOT NULL,
  name varchar(255) NOT NULL,
  version INT NOT NULL,
  is_pingback_time_enabled bit NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT UK_PP_NAME UNIQUE (name)
);

---------------------------------------------------------------------------------------------------------------
-- product_profle_feature_join
---------------------------------------------------------------------------------------------------------------

CREATE TABLE product_profle_feature_join (
  product_profile_id [numeric](19, 0) NOT NULL,
  feature_id [numeric](19, 0) NOT NULL,
  PRIMARY KEY (product_profile_id,feature_id)
);

---------------------------------------------------------------------------------------------------------------
-- profile_authorization
---------------------------------------------------------------------------------------------------------------

CREATE TABLE profile_authorization (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  access_level_id [numeric](19, 0) NOT NULL,
  feature_id [numeric](19, 0) NOT NULL,
  feature_version_id [numeric](19, 0) NOT NULL,
  product_profile_id [numeric](19, 0) NULL,
  profile_role_id [numeric](19, 0) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT UK_PROF_AUTH_ALL UNIQUE (product_profile_id,profile_role_id,feature_id,feature_version_id,access_level_id)
);

---------------------------------------------------------------------------------------------------------------
-- profile_role
---------------------------------------------------------------------------------------------------------------

CREATE TABLE profile_role (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  name varchar(255) NULL,
  product_profile_id [numeric](19, 0) NULL,
  value INT NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT UK_PR_NAME_VALUE_PROFILE_ID UNIQUE (name,value,product_profile_id),
  CONSTRAINT UK_PR_VALUE_PROFILE_ID UNIQUE (value,product_profile_id),
  CONSTRAINT UK_PR_NAME_PROFILE_ID UNIQUE (name,product_profile_id)
);

---------------------------------------------------------------------------------------------------------------
--reports_config
---------------------------------------------------------------------------------------------------------------

CREATE TABLE reports_config (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  is_system_user_authorized bit NOT NULL,
  PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- standard_license_config
---------------------------------------------------------------------------------------------------------------

CREATE TABLE standard_license_config (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,  
  is_customer_config bit NOT NULL,
  enabled bit NOT NULL,
  expiration_date [datetime] DEFAULT NULL,
  maintenance_date [datetime] DEFAULT NULL,
  created_date [datetime] DEFAULT NULL,
  modified_date [datetime] DEFAULT NULL, 
  number_of_licenses INT NOT NULL,
  number_of_occupied_licenses INT NOT NULL,
  version_id [numeric](19, 0) NOT NULL, 
  customer_config_id [numeric](19, 0) DEFAULT NULL,
  customer_id [numeric](19, 0) DEFAULT NULL,
  product_profile_id [numeric](19, 0) DEFAULT NULL,
  profile_role_id [numeric](19, 0) DEFAULT NULL, 
  system_user_id [numeric](19, 0) DEFAULT NULL,
  PRIMARY KEY (id) 
);
---------------------------------------------------------------------------------------------------------------
-- system_user_limas
---------------------------------------------------------------------------------------------------------------

CREATE TABLE system_user_limas (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  company varchar(255) NULL,
  contact varchar(255) NULL,
  email varchar(255) NULL,
  enabled bit NOT NULL,
  first_name varchar(255) NULL,
  is_customer_config bit NOT NULL,
  is_default bit NOT NULL,
  is_private bit NOT NULL,
  last_name varchar(255) NULL,
  local varchar(255) NULL,
  password varchar(255) NULL,
  user_name varchar(255) NULL,
  system_user_role_id [numeric](19, 0) NULL,
  PRIMARY KEY (id),
  CONSTRAINT UK_SU_USR_NAME UNIQUE (user_name)
);

---------------------------------------------------------------------------------------------------------------
-- system_user_limas_group_join
---------------------------------------------------------------------------------------------------------------

CREATE TABLE system_user_limas_group_join (
  system_user_limas_id [numeric](19, 0) NOT NULL,
  group_id [numeric](19, 0) NOT NULL,
  PRIMARY KEY (system_user_limas_id,group_id)
);

---------------------------------------------------------------------------------------------------------------
-- system_user_limas_product_profile_join
---------------------------------------------------------------------------------------------------------------

CREATE TABLE system_user_limas_product_profile_join (
  system_user_limas_id [numeric](19, 0) NOT NULL,
  product_profile_id [numeric](19, 0) NOT NULL,
  PRIMARY KEY (system_user_limas_id,product_profile_id)
);

---------------------------------------------------------------------------------------------------------------
-- system_user_role
---------------------------------------------------------------------------------------------------------------

CREATE TABLE system_user_role (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  name varchar(255) NULL,
  PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- update_config
---------------------------------------------------------------------------------------------------------------

CREATE TABLE update_config (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  application_sub_directory varchar(255) NULL,
  data_sub_directory varchar(255) NULL,
  directory varchar(255) NULL,
  is_squirrel_update_server bit NOT NULL,
  repository_type VARCHAR(255) NULL,
  PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- user_group
---------------------------------------------------------------------------------------------------------------

CREATE TABLE user_group (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  comment varchar(255) NULL,
  enabled bit NOT NULL,
  is_customer_config bit NOT NULL,
  name varchar(255) NOT NULL,
  parent_id [numeric](19, 0) NULL,
  PRIMARY KEY (id),
  CONSTRAINT UK_GROUP_NAME UNIQUE (name)
);

---------------------------------------------------------------------------------------------------------------
-- user_limas
---------------------------------------------------------------------------------------------------------------

CREATE TABLE user_limas (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  client_id varchar(255) NOT NULL,
  company varchar(255) NOT NULL,
  contact varchar(255) NULL,
  email varchar(255) NOT NULL,
  enabled bit NOT NULL,
  first_name varchar(255) NOT NULL,
  last_name varchar(255) NOT NULL,
  local varchar(255) NULL,
  password varchar(255) NOT NULL,
  version_time [datetime] NULL,
  group_id [numeric](19, 0) NOT NULL,
  delivery_note VARCHAR(255),
  PRIMARY KEY (id),
  CONSTRAINT UK_US_EM_CL_ID UNIQUE (email,client_id)
);

Create INDEX user_index_email on user_limas (email);
Create INDEX user_index_clientId on user_limas (client_id);

---------------------------------------------------------------------------------------------------------------
-- floating_license_history
---------------------------------------------------------------------------------------------------------------

CREATE TABLE floating_license_history (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  created_on [datetime] NULL,
  enabled bit NOT NULL,
  expiring_on [datetime] NULL,
  deleted_on [datetime] NULL,
  floating_license_config_id [numeric](19, 0) NULL,
  hardware_id varchar(255) NULL,
  contact varchar(255) NULL,
  email varchar(255) NULL,
  user_id [numeric](19, 0) NOT NULL,
  product_profile_name varchar(255) DEFAULT NULL,
  profile_role_name varchar(255) DEFAULT NULL,
  feature_name varchar(255) DEFAULT NULL,
  feature_version varchar(255) DEFAULT NULL,
  PRIMARY KEY (id)
);


---------------------------------------------------------------------------------------------------------------
-- update_report
---------------------------------------------------------------------------------------------------------------


CREATE TABLE update_report (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  cause_of_failure text NULL,
  comments text NULL,
  created_time [datetime] NULL,
  feature_id VARCHAR(255) NULL,
  feature_version VARCHAR(255) NULL,
  hardware_id varchar(255) NULL,
  status int NOT NULL,
  type VARCHAR(255) NULL,
  system_user_id [numeric](19, 0) NULL,
  user_id [numeric](19, 0) NULL,
  PRIMARY KEY (id)
);

--------------------------------------------------------------------------------------------------------------
-- update_report_history 
---------------------------------------------------------------------------------------------------------------
CREATE TABLE update_report_history (
    id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
    [user] varchar(255) NULL,
    feature_id varchar(255) NULL,
    feature_version varchar(255) NULL,
    hardware_id varchar(255) NULL,
    status bit DEFAULT 0,
    [type] varchar(255) DEFAULT NULL,
    created_time [datetime] DEFAULT NULL,
    cause_of_failure varchar(255) NULL,
    comments varchar(255) NULL,
    system_user_id varchar(255) NULL,
    PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- security_token
---------------------------------------------------------------------------------------------------------------

CREATE TABLE security_token (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  token varchar(255) NULL,
  version_time [datetime] NULL,
  user_id [numeric](19, 0) NULL,
  PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- gdpr_config
---------------------------------------------------------------------------------------------------------------

CREATE TABLE gdpr_config (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  is_gdpr_compliance_required bit NOT NULL,
  gdpr_license nvarchar(MAX) DEFAULT NULL
  PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- gdpr_consent
---------------------------------------------------------------------------------------------------------------

CREATE TABLE gdpr_consent (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  status smallint NOT NULL DEFAULT 0,
  version_time [datetime] NULL,
  user_id [numeric](19, 0) NULL,
  comments varchar(255) DEFAULT NULL,
  PRIMARY KEY (id)
);

---------------------------------------------------------------------------------------------------------------
-- password_reset_token
---------------------------------------------------------------------------------------------------------------

CREATE TABLE password_reset_token (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  token_string varchar(255) DEFAULT NULL,
  email varchar(255) NOT NULL,
  created_date [datetime] NULL,
  PRIMARY KEY (id)
);


---------------------------------------------------------------------------------------------------------------
-- Foreign keys
---------------------------------------------------------------------------------------------------------------

ALTER TABLE access_level WITH CHECK ADD CONSTRAINT FK_AL_FEATURE_ID FOREIGN KEY (feature_id) REFERENCES feature(id);

ALTER TABLE access_level CHECK CONSTRAINT FK_AL_FEATURE_ID;

ALTER TABLE customer WITH CHECK ADD CONSTRAINT FK_CUS_USER_ID FOREIGN KEY (system_user_id) REFERENCES system_user_limas(id);

ALTER TABLE customer CHECK CONSTRAINT FK_CUS_USER_ID;

ALTER TABLE customer_group_join WITH CHECK ADD CONSTRAINT FK_CGJ_JOIN_CUSTOMER_ID FOREIGN KEY (customer_id) REFERENCES customer(id);

ALTER TABLE customer_group_join CHECK CONSTRAINT FK_CGJ_JOIN_CUSTOMER_ID;

ALTER TABLE customer_group_join WITH CHECK ADD CONSTRAINT FK_CGJ_JOIN_GROUP_ID FOREIGN KEY (group_id) REFERENCES user_group(id);

ALTER TABLE customer_group_join CHECK CONSTRAINT FK_CGJ_JOIN_GROUP_ID;

ALTER TABLE feature_version WITH CHECK ADD CONSTRAINT FK_SYSTEM_USER FOREIGN KEY (system_user_id) REFERENCES system_user_limas(id);

ALTER TABLE feature_version CHECK CONSTRAINT FK_SYSTEM_USER;

ALTER TABLE feature_version WITH CHECK ADD CONSTRAINT FK_FV_FEATURE_ID FOREIGN KEY (feature_id) REFERENCES feature(id);

ALTER TABLE feature_version CHECK CONSTRAINT FK_SYSTEM_USER;

ALTER TABLE floating_license WITH CHECK ADD CONSTRAINT FK_FL_PRODUCT_PROFILE_ID FOREIGN KEY (product_profile_id) REFERENCES product_profile(id);

ALTER TABLE floating_license CHECK CONSTRAINT FK_FL_PRODUCT_PROFILE_ID;

ALTER TABLE floating_license WITH CHECK ADD CONSTRAINT FK_FL_PROFILE_ROLE_ID FOREIGN KEY (profile_role_id) REFERENCES profile_role(id);

ALTER TABLE floating_license CHECK CONSTRAINT FK_FL_PROFILE_ROLE_ID;

ALTER TABLE floating_license WITH CHECK ADD CONSTRAINT FK_FL_FLOATING_LICENSE_CONFIG_ID FOREIGN KEY (fl_config_id) REFERENCES floating_license_config(id);

ALTER TABLE floating_license CHECK CONSTRAINT FK_FL_PROFILE_ROLE_ID;

ALTER TABLE floating_license_checkout_config WITH CHECK ADD CONSTRAINT FK_FL_CONFIG_ID FOREIGN KEY (fl_config_id) REFERENCES floating_license_config(id);

ALTER TABLE floating_license_checkout_config CHECK CONSTRAINT FK_FL_CONFIG_ID;

ALTER TABLE floating_license_config WITH CHECK ADD CONSTRAINT FK_FLC_PRODUCT_PROFILE_ID FOREIGN KEY (product_profile_id) REFERENCES product_profile(id);

ALTER TABLE floating_license_config CHECK CONSTRAINT FK_FLC_PRODUCT_PROFILE_ID;

ALTER TABLE floating_license_config WITH CHECK ADD CONSTRAINT FK_FLC_PROFILE_ROLE_ID FOREIGN KEY (profile_role_id) REFERENCES profile_role(id);

ALTER TABLE floating_license_config CHECK CONSTRAINT FK_FLC_PROFILE_ROLE_ID;

ALTER TABLE floating_license_config WITH CHECK ADD CONSTRAINT FK_GROUP_ID FOREIGN KEY (group_id) REFERENCES user_group(id);

ALTER TABLE floating_license_config CHECK CONSTRAINT FK_GROUP_ID;

ALTER TABLE floating_license_config WITH CHECK ADD CONSTRAINT FK_FLC_SYSTEM_USER FOREIGN KEY (system_user_id) REFERENCES system_user_limas(id);

ALTER TABLE floating_license_config CHECK CONSTRAINT FK_FLC_SYSTEM_USER;

ALTER TABLE hardware_id WITH CHECK ADD CONSTRAINT FK_HD_USER_ID FOREIGN KEY (user_id) REFERENCES user_limas(id);

ALTER TABLE hardware_id CHECK CONSTRAINT FK_HD_USER_ID;

ALTER TABLE license WITH CHECK ADD CONSTRAINT FK_HARDWARE_ID FOREIGN KEY (hardware_id) REFERENCES hardware_id(id);

ALTER TABLE license CHECK CONSTRAINT FK_HARDWARE_ID;

ALTER TABLE license WITH CHECK ADD CONSTRAINT FK_PRODUCT_PROFILE_ID FOREIGN KEY (product_profile_id) REFERENCES product_profile(id);

ALTER TABLE license CHECK CONSTRAINT FK_PRODUCT_PROFILE_ID;

ALTER TABLE license WITH CHECK ADD CONSTRAINT FK_PROFILE_ROLE_ID FOREIGN KEY (profile_role_id) REFERENCES profile_role(id);

ALTER TABLE license CHECK CONSTRAINT FK_PROFILE_ROLE_ID;

ALTER TABLE license WITH CHECK ADD CONSTRAINT FK_USER_ID FOREIGN KEY (user_id) REFERENCES user_limas(id);

ALTER TABLE license CHECK CONSTRAINT FK_USER_ID;

ALTER TABLE license_request WITH CHECK ADD CONSTRAINT FK_LI_SYSTEM_USER FOREIGN KEY (system_user_id) REFERENCES system_user_limas(id);

ALTER TABLE license_request CHECK CONSTRAINT FK_LI_SYSTEM_USER;

ALTER TABLE license_ping_back_time WITH CHECK ADD CONSTRAINT FK_PR_PRODUCT_PROFILE_ID FOREIGN KEY (product_profile_id) REFERENCES product_profile (id);

ALTER TABLE license_ping_back_time CHECK CONSTRAINT FK_PR_PRODUCT_PROFILE_ID;

ALTER TABLE product_profle_feature_join WITH CHECK ADD CONSTRAINT FK_PR_FE_JOIN_PROFILE_ID FOREIGN KEY (product_profile_id) REFERENCES product_profile(id);

ALTER TABLE product_profle_feature_join CHECK CONSTRAINT FK_PR_FE_JOIN_PROFILE_ID;

ALTER TABLE product_profle_feature_join WITH CHECK ADD CONSTRAINT FK_PR_FE_JOIN_FEATURE_ID FOREIGN KEY (feature_id) REFERENCES feature(id);

ALTER TABLE product_profle_feature_join CHECK CONSTRAINT FK_PR_FE_JOIN_FEATURE_ID;

ALTER TABLE profile_authorization WITH CHECK ADD CONSTRAINT FK_PA_PROFILE_ID FOREIGN KEY (product_profile_id) REFERENCES product_profile(id);

ALTER TABLE profile_authorization CHECK CONSTRAINT FK_PA_PROFILE_ID;

ALTER TABLE profile_role WITH CHECK ADD CONSTRAINT FK_PR_PROFILE_ID FOREIGN KEY (product_profile_id) REFERENCES product_profile(id);

ALTER TABLE profile_role CHECK CONSTRAINT FK_PR_PROFILE_ID;

ALTER TABLE standard_license_config WITH CHECK ADD CONSTRAINT FK_CUSTOMER_CONFIG_ID FOREIGN KEY (customer_config_id) REFERENCES customer_config(id);

ALTER TABLE standard_license_config CHECK CONSTRAINT FK_CUSTOMER_CONFIG_ID;

ALTER TABLE standard_license_config WITH CHECK ADD CONSTRAINT FK_CUSTOMER_ID FOREIGN KEY (customer_id) REFERENCES customer(id);

ALTER TABLE standard_license_config CHECK CONSTRAINT FK_CUSTOMER_ID;

ALTER TABLE standard_license_config WITH CHECK ADD CONSTRAINT FK_SLC_PRODUCT_PROFILE_ID  FOREIGN KEY (product_profile_id) REFERENCES product_profile(id);

ALTER TABLE standard_license_config CHECK CONSTRAINT FK_SLC_PRODUCT_PROFILE_ID ;

ALTER TABLE standard_license_config WITH CHECK ADD CONSTRAINT FK_SLC_PROFILE_ROLE_ID  FOREIGN KEY (profile_role_id) REFERENCES profile_role(id);

ALTER TABLE standard_license_config CHECK CONSTRAINT FK_SLC_PROFILE_ROLE_ID ;

ALTER TABLE standard_license_config WITH CHECK ADD CONSTRAINT FK_SLC_SYSTEM_USER  FOREIGN KEY (system_user_id) REFERENCES system_user_limas(id);

ALTER TABLE standard_license_config CHECK CONSTRAINT FK_SLC_SYSTEM_USER ;

ALTER TABLE system_user_limas WITH CHECK ADD CONSTRAINT FK_SU_ROLE_ID FOREIGN KEY (system_user_role_id) REFERENCES system_user_role(id);

ALTER TABLE system_user_limas CHECK CONSTRAINT FK_SU_ROLE_ID;

ALTER TABLE system_user_limas_group_join WITH CHECK ADD CONSTRAINT FK_SUGJ_USER_ID FOREIGN KEY (system_user_limas_id) REFERENCES system_user_limas(id);

ALTER TABLE system_user_limas_group_join CHECK CONSTRAINT FK_SUGJ_USER_ID;

ALTER TABLE system_user_limas_group_join WITH CHECK ADD CONSTRAINT FK_SUGJ_GROUP_ID FOREIGN KEY (group_id) REFERENCES user_group(id);

ALTER TABLE system_user_limas_group_join CHECK CONSTRAINT FK_SUGJ_GROUP_ID;

ALTER TABLE system_user_limas_product_profile_join WITH CHECK ADD CONSTRAINT FK_SU_PP_JOIN_USER_ID FOREIGN KEY (system_user_limas_id) REFERENCES system_user_limas(id);

ALTER TABLE system_user_limas_product_profile_join CHECK CONSTRAINT FK_SU_PP_JOIN_USER_ID;

ALTER TABLE system_user_limas_product_profile_join WITH CHECK ADD CONSTRAINT FK_SU_PP_JOIN_PROFILE_ID FOREIGN KEY (product_profile_id) REFERENCES product_profile(id);

ALTER TABLE system_user_limas_product_profile_join CHECK CONSTRAINT FK_SU_PP_JOIN_PROFILE_ID;

ALTER TABLE user_group WITH CHECK ADD CONSTRAINT FK_UG_PARENT_ID FOREIGN KEY (parent_id) REFERENCES user_group(id);

ALTER TABLE user_group CHECK CONSTRAINT FK_UG_PARENT_ID;

ALTER TABLE user_limas WITH CHECK ADD CONSTRAINT FK_U_GROUP_ID FOREIGN KEY (group_id) REFERENCES user_group(id);

ALTER TABLE user_limas CHECK CONSTRAINT FK_U_GROUP_ID;

ALTER TABLE update_report WITH CHECK ADD CONSTRAINT FK_UR_USER_ID FOREIGN KEY (user_id) REFERENCES user_limas(id);

ALTER TABLE update_report CHECK CONSTRAINT FK_UR_USER_ID;

ALTER TABLE update_report WITH CHECK ADD CONSTRAINT FK_UR_SYSTEM_USER FOREIGN KEY (system_user_id) REFERENCES system_user_limas(id);

ALTER TABLE update_report CHECK CONSTRAINT FK_UR_SYSTEM_USER;

ALTER TABLE security_token WITH CHECK ADD CONSTRAINT FK_ST_USER_ID FOREIGN KEY (user_id) REFERENCES user_limas(id);

ALTER TABLE security_token CHECK CONSTRAINT FK_ST_USER_ID;

ALTER TABLE gdpr_consent WITH CHECK ADD CONSTRAINT FK_GDPR_USER_ID FOREIGN KEY (user_id) REFERENCES user_limas(id);

ALTER TABLE gdpr_consent CHECK CONSTRAINT FK_GDPR_USER_ID;
