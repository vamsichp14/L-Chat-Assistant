angular.module('limasApp').
  
factory('GlobalSettingsService', ['$rootScope', '$cookies', 
    function($rootScope, $cookies) {
	
	var loggedInUser = undefined;
	
	function GlobalSettings(activeUserGroup, includeSubgroupUsers, numberOfItemsPerPage, groupSectionHeight, showUserGroups, userGroupWidth) {
		this.activeUserGroup = activeUserGroup;
		this.includeSubgroupUsers = includeSubgroupUsers;
		this.numberOfItemsPerPage = numberOfItemsPerPage;
		this.groupSectionHeight = groupSectionHeight;
		this.userGroupWidth = userGroupWidth
		this.showUserGroups = showUserGroups;
	}
	
	/**
	 * Store the settings in rootScocpe. this allows us to observe changes in the settings done by the user via controller.
	 * In case of modification, we update the values in the cookie
	 */
	$rootScope.settings = new GlobalSettings(undefined, false, 5, 140,false);

	var datepickerOptions = {
            format: 'yyyy-mm-dd',
            language: 'en',
            startDate: Date.today(),
            autoclose: true,
            weekStart: 0
        }
	
	// try to read out the last user:
	 var activeUserGroup = $cookies.get('activeUserGroup');
	 var includeSubgroupUsers = $cookies.get('includeSubgroupUsers');
	 var numberOfItemsPerPage = $cookies.get('numberOfItemsPerPage');
	 var groupSectionHeight = $cookies.get('groupSectionHeight');
	 var showUserGroups = $cookies.get('showUserGroups');
	 var userGroupWidth = $cookies.get('userGroupWidth');
	 
	 if (activeUserGroup) {
		 $rootScope.settings.activeUserGroup = activeUserGroup;
	 }
	 if (includeSubgroupUsers) {
		 $rootScope.settings.includeSubgroupUsers = includeSubgroupUsers;
	 }
	 if (numberOfItemsPerPage) {
		 $rootScope.settings.numberOfItemsPerPage = numberOfItemsPerPage;
	 }
	 if (groupSectionHeight) {
		 $rootScope.settings.groupSectionHeight = groupSectionHeight;
	 }
	 if (showUserGroups) {
		 $rootScope.settings.showUserGroups = showUserGroups;
	 }
	 if (userGroupWidth) {
		$rootScope.settings.userGroupWidth = userGroupWidth;
	}
	
	$rootScope.$watch('settings', function(newVal) {
		$cookies.put('activeUserGroup', newVal.activeUserGroup);
		$cookies.put('includeSubgroupUsers', newVal.includeSubgroupUsers);
		$cookies.put('numberOfItemsPerPage', newVal.numberOfItemsPerPage);
		$cookies.put('groupSectionHeight', newVal.groupSectionHeight);
		$cookies.put('showUserGroups', newVal.showUserGroups);
		$cookies.put('userGroupWidth', newVal.userGroupWidth);
		
    }, true);
	

    return {
    	getSettings : function() {return $rootScope.settings;},

    	setLoggedInUser : function(user) {this.loggedInUser = user;},
    	
    	getLoggedInUser : function() {return this.loggedInUser},
    	
    	minDate : Date.today().toString('yyyy-MM-dd'),
    	
    	datepickerOptions : datepickerOptions

    };
  }]);
