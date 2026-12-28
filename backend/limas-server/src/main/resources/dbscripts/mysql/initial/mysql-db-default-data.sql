
# ---------------------------------------------------------------------------------------
# Default data for MySQL database
# ----------------------------------------------------------------------------------------

INSERT INTO system_user_role VALUES (1,'ADMIN_USER'),(2,'SUPER_USER');

INSERT INTO user_group VALUES (1,'This is a default group',1,0,'LIMAS-Root-Group',NULL);

INSERT INTO system_user_limas VALUES (1,'','','',1,'',0,1,1,'Administrator','','6a934b45144e3758911efa29ed68fb2d420fa7bd568739cdcda9251fa9609b1e','admin',1);
INSERT INTO system_user_limas VALUES (2,'','','',1,'',0,0,1,'','','e6b839dc116fa43b949d08305f12328b3b871d3ff9c23b22fdfc1ca9253c4735','sedfgwefpoi3ldowe',1);
INSERT INTO system_user_limas VALUES (3,'company','contact','user@mail.com',1,'firstName',0,0,0,'lastName','local','5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8','user',1);
INSERT INTO system_user_limas VALUES (4,'company','contact','superuser@mail.com',1,'super',0,0,0,'user','local','5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8','superuser',2);

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 1.5.7.GA
# -------------------------------------------------------------------------------------------------------------

INSERT INTO system_user_limas VALUES (5,'','','',1,'',0,0,1,'','','gDB7bW65b374xPjKSKTq','updateServerAdmin',1);

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 1.6.0.GA
# -------------------------------------------------------------------------------------------------------------

INSERT INTO system_user_limas VALUES (6,'','','',1,'',0,0,1,'','','dG9rZW51c2VyOlNlY3VyZUAwNQ==','dG9rZW51c2Vy',1);

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.1.0.GA
# -------------------------------------------------------------------------------------------------------------

INSERT INTO gdpr_config VALUES (1,false,"");

# -------------------------------------------------------------------------------------------------------------
# -- Changes for 2.x.x.GA
# -------------------------------------------------------------------------------------------------------------
