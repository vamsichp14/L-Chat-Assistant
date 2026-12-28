-- -------------------------------------------------------------------------------------------------------------
-- MSSQL script changes from Limas 1.4.9.GA to 1.5.4.GA
-- -------------------------------------------------------------------------------------------------------------

-- -------------------------------------------------------------------------------------------------------------
-- MSSQL script changes from Limas 1.4.9.GA to 1.5.1.quick-fix starts here
-- -------------------------------------------------------------------------------------------------------------

-- -------------------------------------------------------------------------------------------------------------
-- floating_license_checkout_config starts here
-- -------------------------------------------------------------------------------------------------------------

CREATE TABLE [dbo].[floating_license_checkout_config](
	[id] [numeric](19, 0) IDENTITY(1,1) NOT NULL,
	[checkout_time] [int] NOT NULL,
	[fl_config_id] [numeric](19, 0) NULL,
PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON) ON [PRIMARY]
) ON [PRIMARY]

GO

ALTER TABLE [dbo].[floating_license_checkout_config]  WITH CHECK ADD  CONSTRAINT [FK_FL_CONFIG_ID] FOREIGN KEY([fl_config_id])
REFERENCES [dbo].[floating_license_config] ([id])
GO

ALTER TABLE [dbo].[floating_license_checkout_config] CHECK CONSTRAINT [FK_FL_CONFIG_ID]
GO

-- -------------------------------------------------------------------------------------------------------------
-- floating_license_checkout_config ends here
-- -------------------------------------------------------------------------------------------------------------

ALTER TABLE floating_license_config ADD available_for_checkout bit NOT NULL;

-- -------------------------------------------------------------------------------------------------------------
-- MSSQL script changes from Limas 1.4.9.GA to 1.5.1.quick-fix ends here
-- -------------------------------------------------------------------------------------------------------------

-- -------------------------------------------------------------------------------------------------------------
-- MSSQL script changes from Limas 1.5.1.quick-fix to 1.5.4.GA
-- -------------------------------------------------------------------------------------------------------------


ALTER TABLE floating_license DROP CONSTRAINT FK_PRODUCT_PROFILE_ID;

ALTER TABLE floating_license DROP CONSTRAINT FK_PROFILE_ROLE_ID;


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

ALTER TABLE license
	ADD CONSTRAINT FK_PRODUCT_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
	ON UPDATE CASCADE
	ON DELETE CASCADE
;

ALTER TABLE license
	ADD CONSTRAINT FK_PROFILE_ROLE_ID
	FOREIGN KEY (profile_role_id)
	REFERENCES profile_role (id)
	ON UPDATE CASCADE
	ON DELETE CASCADE
;

ALTER TABLE license_request ADD reasonof_request int NOT NULL;

ALTER TABLE license_request ADD order_number VARCHAR(255);

ALTER TABLE license_request ADD other_request_comments VARCHAR(255);

ALTER TABLE user_limas DROP CONSTRAINT UK_8xren2po5efbjpyt8qoieevmu;

ALTER TABLE user_limas ADD client_id VARCHAR(255) NOT NULL;

CREATE INDEX user_index_email ON user_limas (email);

CREATE INDEX user_index_clientId ON user_limas (client_id);

ALTER TABLE user_limas ADD CONSTRAINT UK_US_EM_CL_ID UNIQUE (email, client_id);

-- -------------------------------------------------------------------------------------------------------------
-- Changes for 1.5.7.GA
-- -------------------------------------------------------------------------------------------------------------

ALTER TABLE update_config ADD is_squirrel_update_server bit NOT NULL DEFAULT 0;

ALTER TABLE update_config ADD repository_type VARCHAR(255);

CREATE TABLE floating_license_history (
  id BIGINT NOT NULL,
  created_on datetime DEFAULT NULL,
  enabled bit NOT NULL,
  expiring_on datetime DEFAULT NULL,
  deleted_on datetime DEFAULT NULL,
  fl_config_id BIGINT DEFAULT NULL,
  hardware_id varchar(255) DEFAULT NULL,
  user_id numeric(19,0) NOT NULL,
  product_profile_id numeric(19,0) DEFAULT NULL,
  profile_role_id numeric(19,0) DEFAULT NULL,
  PRIMARY KEY (id)
);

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
  id BIGINT NOT NULL,
  cause_of_failure text DEFAULT NULL,
  comments text DEFAULT NULL,
  created_time datetime DEFAULT NULL,
  feature_id VARCHAR(255) DEFAULT NULL,
  feature_version VARCHAR(255) DEFAULT NULL,
  hardware_id varchar(255) DEFAULT NULL,
  status int NOT NULL,
  type VARCHAR(255) DEFAULT NULL,
  system_user_id numeric(19,0) DEFAULT NULL,
  user_id numeric(19,0) DEFAULT NULL,
  PRIMARY KEY (id)
);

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

-- -------------------------------------------------------------------------------------------------------------
-- Changes for 1.5.9.GA
-- -------------------------------------------------------------------------------------------------------------

ALTER TABLE floating_license_history DROP CONSTRAINT FK_FLH_FLOATING_LICENSE_CONFIG_ID;

EXEC sp_rename 'floating_license_history.fl_config_id', 'floating_license_config_id', 'COLUMN';

ALTER TABLE floating_license_history drop index FK_FLH_FLOATING_LICENSE_CONFIG_ID;

ALTER TABLE floating_license_history drop constraint FK_FLH_FLOATING_LICENSE_CONFIG_ID;

-- -------------------------------------------------------------------------------------------------------------
-- -- Changes for 2.0.0
-- -------------------------------------------------------------------------------------------------------------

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

ALTER TABLE security_token CHECK ADD CONSTRAINT FK_ST_USER_ID FOREIGN KEY (user_id) REFERENCES user_limas(id);

ALTER TABLE license ADD created_date [datetime] NOT NULL DEFAULT GETDATE();

ALTER TABLE license ADD modified_date [datetime] NOT NULL DEFAULT GETDATE();

-- -------------------------------------------------------------------------------------------------------------
-- floating_license_config_history
-- -------------------------------------------------------------------------------------------------------------

CREATE TABLE floating_license_config_history (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  floating_license_config_id [numeric](19, 0),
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
  group_id [numeric](19, 0) NOT NULL,
  product_profile_id [numeric](19, 0) NOT NULL,
  profile_role_id [numeric](19, 0) NOT NULL,
  system_user_id [numeric](19, 0) NOT NULL,
  created_by varchar(255) NULL,
  deleted_by varchar(255) NULL,
  feature_name varchar(255) NULL,
  feature_version varchar(255) NULL,  
  PRIMARY KEY (id)
);


ALTER TABLE floating_license_config ADD created_date [datetime] NULL;

ALTER TABLE floating_license_config ADD modified_date [datetime] NULL;

ALTER TABLE floating_license_config ADD system_user_id [numeric](19, 0) NULL;

ALTER TABLE floating_license_config CHECK ADD CONSTRAINT FK_FLC_SYSTEM_USER FOREIGN KEY (system_user_id) REFERENCES system_user_limas(id);

-- -------------------------------------------------------------------------------------------------------------
-- -- Changes for 2.0.1
-- -------------------------------------------------------------------------------------------------------------
-------------------------------------------------------------------------------------------------------------
-- license history
 -------------------------------------------------------------------------------------------------------------

CREATE TABLE license_history (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  license_id [numeric](19, 0),
  enabled bit NOT NULL,
  hardware_id varchar(255) NULL,
  contact varchar(255) NULL,
  email varchar(255) NOT NULL,
  expiration_date [datetime] NULL,
  maintenance_date [datetime] NULL,
  created_date [datetime] NULL ,
  modified_date [datetime] NULL,
  group_name varchar(255) NULL,
  product_profile_name varchar(255) NULL,
  profile_role_name varchar(255) NULL,
  feature_name varchar(255) NULL,
  feature_version varchar(255) NULL,
  PRIMARY KEY (id)
);


ALTER TABLE floating_license_config_history ALTER COLUMN group_id  group_name; 

ALTER TABLE floating_license_config_history ALTER COLUMN group_name VARCHAR(255) NULL;

ALTER TABLE floating_license_config_history ALTER COLUMN product_profile_id  product_profile_name; 

ALTER TABLE floating_license_config_history ALTER COLUMN product_profile_name VARCHAR(255) NULL;

ALTER TABLE floating_license_config_history ALTER COLUMN profile_role_id  profile_role_name; 

ALTER TABLE floating_license_config_history ALTER COLUMN profile_role_name VARCHAR(255) NULL;


-- -------------------------------------------------------------------------------------------------------------
-- -- Changes for 2.0.3
-- -------------------------------------------------------------------------------------------------------------

ALTER TABLE license_history ADD deleted_on [datetime] NULL;

ALTER TABLE floating_license_history ADD contact VARCHAR(255) NULL;

ALTER TABLE floating_license_history ADD email VARCHAR(255)  NULL;

ALTER TABLE floating_license_history ADD product_profile_name VARCHAR(255) NULL;

ALTER TABLE floating_license_history ADD profile_role_name VARCHAR(255) NULL;

ALTER TABLE floating_license_history ADD feature_name VARCHAR(255) NULL;

ALTER TABLE floating_license_history ADD feature_version VARCHAR(255) NULL;

----------------------------------------------------------------------------------------------------------------------
-- *************** Do this only if there are existing floating license history in the table ************* - start
---------------------------------------------------------------------------------------------------------------------

-- -----------------------------
-- -- product_profile name
-- -----------------------------

UPDATE flh
SET flh.product_profile_name = pp.name
From floating_license_history flh INNER JOIN product_profile pp on 
flh.product_profile_id = pp.id
where pp.id = flh.product_profile_id;   
    
-- -----------------------------
-- -- profile_role name
-- -----------------------------

UPDATE flh
SET flh.profile_role_name = pr.name
From floating_license_history flh INNER JOIN profile_role pr on 
flh.profile_role_id = pr.id
where pr.id = flh.profile_role_id;
     
-- -----------------------------
-- -- userinfo contact/email
-- -----------------------------

UPDATE flh
SET flh.contact = ul.contact,
    flh.email = ul.email
From floating_license_history flh INNER JOIN user_limas ul on 
flh.user_id = ul.id
where ul.id = flh.user_id;

-- -----------------------------
-- -- feature name
-- -----------------------------

UPDATE flh
SET flh.feature_name = f.name
FROM floating_license_history flh 
inner join product_profle_feature_join ppf on flh.product_profile_id = ppf.product_profile_id
inner join feature f on ppf.feature_id = f.id
where ppf.product_profile_id = flh.product_profile_id;

-- -----------------------------
-- -- feature version
-- -----------------------------

UPDATE flh
SET flh.feature_version = fv.feature_version
FROM floating_license_history flh 
inner join product_profle_feature_join ppf on flh.product_profile_id = ppf.product_profile_id
inner join feature f on ppf.feature_id = f.id
inner join feature_version fv ON f.id = fv.feature_id
where ppf.product_profile_id = flh.product_profile_id;

----------------------------------------------------------------------------------------------------------------------
-- *************** Do this only if there are existing floating license history in the table ************* - end
---------------------------------------------------------------------------------------------------------------------

-- -----------------------------
-- -- drop foreign keys
-- -----------------------------
alter table floating_license_history drop FK_FLH_PRODUCT_PROFILE_ID;
alter table floating_license_history drop FK_FLH_PROFILE_ROLE_ID;
alter table floating_license_history drop FK_FLH_USER_ID;

ALTER TABLE floating_license_history
DROP COLUMN product_profile_id;

ALTER TABLE floating_license_history
DROP COLUMN profile_role_id;

-- -------------------------------------------------------------------------------------------------------------
-- -- Changes for 2.0.4
-- -------------------------------------------------------------------------------------------------------------

-- -----------------------------
-- -- reports config
-- -----------------------------

CREATE TABLE reports_config (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  is_system_user_authorized bit NOT NULL,
  PRIMARY KEY (id)
);

-- -----------------------------
-- -- license_ping_back_time
-- -----------------------------

CREATE TABLE license_ping_back_time (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  pingback_time INT NOT NULL,
  product_profile_id [numeric](19, 0) NULL,
  PRIMARY KEY (id)
);

ALTER TABLE license_ping_back_time
	ADD CONSTRAINT FK_PR_PRODUCT_PROFILE_ID
	FOREIGN KEY (product_profile_id)
	REFERENCES product_profile (id)
;

ALTER TABLE product_profile ADD is_pingback_time_enabled bit NOT NULL DEFAULT 0;

-------------------------------------------------------------------------------------------------------------
-- Changes for 2.1.0
-------------------------------------------------------------------------------------------------------------

CREATE TABLE gdpr_consent (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  status smallint NOT NULL DEFAULT 0,
  version_time [datetime] NULL,
  user_id [numeric](19, 0) NULL,
  comments varchar(255) DEFAULT NULL,
  PRIMARY KEY (id)
);

ALTER TABLE gdpr_consent WITH CHECK ADD CONSTRAINT FK_GDPR_USER_ID FOREIGN KEY (user_id) REFERENCES user_limas(id);

ALTER TABLE gdpr_consent CHECK CONSTRAINT FK_GDPR_USER_ID;

CREATE TABLE gdpr_config (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  is_gdpr_compliance_required bit NOT NULL,
  gdpr_license nvarchar(MAX) DEFAULT NULL
  PRIMARY KEY (id)
);

ALTER TABLE license_request ADD gdpr_consent_status smallint  NOT NULL DEFAULT 0;

-------------------------------------------------------------------------------------------------------------
-- Changes for 2.4.0
-------------------------------------------------------------------------------------------------------------

ALTER TABLE floating_license ALTER COLUMN fl_config_id [numeric](19, 0) NOT NULL;

ALTER TABLE user_limas ADD delivery_note VARCHAR(255);

-------------------------------------------------------------------------------------------------------------
-- Changes for 2.9.0
-------------------------------------------------------------------------------------------------------------
-------------------------------------------------------------------------------------------------------------
-- customer_group_join
-------------------------------------------------------------------------------------------------------------

CREATE TABLE customer_group_join (
  customer_id [numeric](19, 0) NOT NULL,
  group_id [numeric](19, 0) NOT NULL,
  PRIMARY KEY (customer_id,group_id)  
);

-------------------------------------------------------------------------------------------------------------
-- customer_config_group_join
-------------------------------------------------------------------------------------------------------------

CREATE TABLE customer_config_group_join (
  customer_config_id [numeric](19, 0) NOT NULL,
  group_id [numeric](19, 0) NOT NULL,
  PRIMARY KEY (customer_config_id,group_id) 
);

INSERT INTO customer_group_join(customer_id,group_id) SELECT id,user_group_id FROM customer;

INSERT INTO customer_config_group_join(customer_config_id,group_id) SELECT id,user_group_id FROM customer_config;

ALTER TABLE customer DROP FK_CUS_GROUP_ID;

ALTER TABLE customer DROP COLUMN user_group_id;

ALTER TABLE customer_config DROP COLUMN user_group_id;

-------------------------------------------------------------------------------------------------------------
-- standard_license_config
-------------------------------------------------------------------------------------------------------------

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

ALTER TABLE customer_group_join WITH CHECK ADD CONSTRAINT FK_CGJ_JOIN_CUSTOMER_ID FOREIGN KEY (customer_id) REFERENCES customer(id);

ALTER TABLE customer_group_join CHECK CONSTRAINT FK_CGJ_JOIN_CUSTOMER_ID;

ALTER TABLE customer_group_join WITH CHECK ADD CONSTRAINT FK_CGJ_JOIN_GROUP_ID FOREIGN KEY (group_id) REFERENCES user_group(id);

ALTER TABLE customer_group_join CHECK CONSTRAINT FK_CGJ_JOIN_GROUP_ID;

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

ALTER TABLE customer ADD is_manipulated bit NOT NULL;

-------------------------------------------------------------------------------------------------------------
-- Changes for 2.10.0
-------------------------------------------------------------------------------------------------------------
ALTER TABLE key_pair ADD keyUID varchar(255) DEFAULT NULL;
ALTER TABLE key_pair ADD active bit DEFAULT 1;

-------------------------------------------------------------------------------------------------------------
-- Changes for 2.11.0
-------------------------------------------------------------------------------------------------------------

ALTER TABLE feature_version ADD update_comment varchar(255) DEFAULT NULL;

CREATE TABLE password_reset_token (
  id [numeric](19, 0) IDENTITY(1,1) NOT NULL,
  token_string varchar(255) DEFAULT NULL,
  email varchar(255) NOT NULL,
  created_date [datetime] NULL,
  PRIMARY KEY (id)
);

-------------------------------------------------------------------------------------------------------------
-- Changes for 2.11.2
-------------------------------------------------------------------------------------------------------------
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

-------------------------------------------------------------------------------------------------------------
-- Changes for 2.12.1
-------------------------------------------------------------------------------------------------------------

ALTER TABLE feature_version ALTER COLUMN update_comment LONGTEXT;
-------------------------------------------------------------------------------------------------------------
-- Changes for 2.x.x
-------------------------------------------------------------------------------------------------------------
-- Changes for 2.13.12 to resolved pentest issue
-------------------------------------------------------------------------------------------------------------
ALTER TABLE email_config
DROP COLUMN smtp_server,
DROP COLUMN smtp_account_name,
DROP COLUMN smtp_account_password,
DROP COLUMN sender_adress;