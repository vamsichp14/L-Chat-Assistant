

var systemUsers = [
               new SystemUser("1", {id:1, name: 'Administrator'}, "admin", "Alfred", "Maier", "admin@kpit.com", "KPIT", "aaa", [], [], true),
               new SystemUser("2", {id:1, name: 'Administrator'}, "anotheradmin", "Another", "SystemUser", "another.admin@bmw.com", "BMW", "abc", [], [], false),
               new SystemUser("3", {id:2, name: 'Superuser'}, "super", "Super", "User", "super.user@kpit.com", "KPIT", "sss", ['1'], ["otx.suite","db.designer"], true),
               new SystemUser("4", {id:2, name: 'Superuser'}, "superuser2", "Another Super", "User", "another.super.user@audi.com", "Audi", "abc", ['1'], ["otx.suite"], false)
			  ];

var userGroups = 
	[
		  new UserGroup('1', "Default", "No comment", 0, null,
			 [
			  new UserGroup('2', "Group AA", "No comment on AA",1, null,
					   [ 
						  new UserGroup('3', "Group AAA", "No comment on AAA", 1, null, [], true)							       
				       ],
				       true)
			 ], true)
	]; 

this.profiles = [
              	new Profile("otx.suite", "OTX Suite", 
              			[
              			 new Role('0', 'User', 100), 
              			 new Role('1', 'Developer', 200)
              			], 
              			['com.kpit.otx'], 
              			[
              			 new ProfileAuthorization('com.kpit.otx', '1.0.0', '0'),
              			 new ProfileAuthorization('com.kpit.otx.subA', '1.7.0', '0'),
              			 new ProfileAuthorization('com.kpit.otx.subB', '2.4.0', '0'),
              			 new ProfileAuthorization('com.kpit.otx', '1.5.0', '1'),
              			 new ProfileAuthorization('com.kpit.otx.subA', '1.7.0', '1'),
              			 new ProfileAuthorization('com.kpit.otx.subB', '2.4.0', '1'),
              			]
              	),
              	new Profile("db.designer", "DB Designer", 
              			[
              			 new Role('0', 'User', 100), 
              			 new Role('1', 'Developer', 200)
              			], 
              			['com.kpit.db'], 
              			[
              			 new ProfileAuthorization('com.kpit.db', '1.5.0', '0'),
              			 new ProfileAuthorization('com.kpit.db.subA', '1.7.0', '0'),
              			 new ProfileAuthorization('com.kpit.db.subB', '2.4.0', '0'),
              			 new ProfileAuthorization('com.kpit.db', '1.5.0', '1'),
              			 new ProfileAuthorization('com.kpit.db.subA', '1.7.0', '1'),
              			 new ProfileAuthorization('com.kpit.db.subB', '2.4.0', '1'),
              			 ]
              	)
             ];

function systemUsersREST_Init($httpBackend) {
	// System Users:
	var regexSystemUserwithParam =  /^.*\/sysusers\/([a-zA-Z0-9]+)$/;
	var regexSystemUsers =  /^.*\/sysusers$/;
	
	$httpBackend.whenGET({test : function(url){ return regexSystemUsers.exec(url) !== null}}).passThrough()
//				respond( function(method, url) {
//					
//					systemUsers.forEach(function(user){
//						user.groups= user.groups.map(function(groupID){ return userGroups.find(function(g){
//							return g.id == groupID
//						})  })
//						user.profiles= user.profiles.map(function(profileID){ return profiles.find(function(p){return p.id == profileID})  })
//					})
//
//				
//					return [200, systemUsers];
//				});

	
	$httpBackend.whenGET({test : function(url){ return regexSystemUserwithParam.exec(url) !== null}}).passThrough()
//			respond(function(method, url){
//					var userName = url.match(regexSystemUserwithParam)[1];
//					var match = systemUsers.find(function(systemUser){return systemUser.userName === userName});
//					
//
//					match.groups = match.groups.map(function(groupID){ userGroups.find(function(g){
//						return g.id == groupID})  
//					})
//					match.profiles = match.profiles.map(function(profileID){ profiles.find(function(p){return p.id == profileID})  })
//					
//
//					
//					return match === undefined ? [404, 'Not found'] : [200, match];
//				});
	
	$httpBackend.whenDELETE({test : function(url){ return regexSystemUserwithParam.exec(url) !== null}}).passThrough()
//				respond(function(method, url){
//					var userName = url.match(regexSystemUserwithParam)[1];
//					var match = systemUsers.find(function(systemUser){return systemUser.userName === userName});
//					systemUsers.remove(match);
//
//					return match === undefined ? [404, 'Not found'] : [200, match];
//				});
	
	$httpBackend.whenPOST({test : function(url){ return regexSystemUsers.exec(url) !== null}}).passThrough()
//				respond(function(method, url, data) {
//					var newEntity = angular.fromJson(data);
//					
//					systemUsers.push(newEntity);
//					return [200, newEntity];
//					
//				});
	
	$httpBackend.whenPUT({test : function(url){ return regexSystemUsers.exec(url) !== null}}).passThrough()
//		respond(function(method, url, data) {
//			var newEntity = angular.fromJson(data);
//			
//			var oldEntity = systemUsers.find(function(systemUser){return systemUser.userName === newEntity.userName})
//			if (!oldEntity)
//				return [404, 'Not found'];
//			
//			systemUsers.remove(oldEntity);
//			systemUsers.push(newEntity);
//			return [200, newEntity];
//			
//		});
}