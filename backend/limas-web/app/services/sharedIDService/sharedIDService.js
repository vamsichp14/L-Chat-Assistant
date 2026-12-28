angular.module('limasApp').
  
	factory('sharedIDService', ['$log',
    function($log) {
		
		var sharedCustData = {};
		var sharedSysUserIDData = {};
		var sharedProfileIDData = {};
		var sharedFeatureIDData = {};
		var sharedGroupData = {};
		var enableFlag = appConfig.enableFlag;

		function setSharedDataProfile(data) {
			data.forEach(function(item) {
				sharedProfileIDData[item.id] = item;
			});
		}
		

		function getUUIDOfProfile(id) {
			return enableFlag ? (sharedProfileIDData[id] ? sharedProfileIDData[id].uuid : null) : id;
		}

		function setSharedDataFeature(data) {
			data.forEach(function(item) {
				sharedFeatureIDData[item.id] = item;
			});
		}

		function getUUIDOfFeature(id) {
			return enableFlag ? (sharedFeatureIDData[id] ? sharedFeatureIDData[id].uuid : null) : id;
		}

		function setSharedGroupData(data) {
			data.forEach(function(item) {
				sharedGroupData[item.id] = item;
			});
		}

		function getUUIDOfGroup(id) {
			return enableFlag ? (sharedGroupData[id] ? sharedGroupData[id].uuid : null) : id;
		}

		function setSharedDataSysUser(data) {
			data.forEach(function(item) {
				sharedSysUserIDData[item.id] = item;
			});
		}

		function getUUIDOfSysUser(id) {
			return enableFlag ? (sharedSysUserIDData[id] ? sharedSysUserIDData[id].uuid : null) : id;
		}

		function setCustData(data) {
			data.forEach(function(item) {
				sharedCustData[item.id] = item;
			});
		}

		function getCustUUID(id){
			return enableFlag ? (sharedCustData[id] ? sharedCustData[id].uuid : null) : id;
			
		}

		return {
			setSharedDataProfile: setSharedDataProfile,
			getUUIDOfProfile: getUUIDOfProfile,
			setSharedDataFeature: setSharedDataFeature,
			getUUIDOfFeature: getUUIDOfFeature,
			setSharedDataSysUser: setSharedDataSysUser,
			getUUIDOfSysUser: getUUIDOfSysUser,
			setCustData: setCustData,
			getCustUUID: getCustUUID,
			generateCharString: generateCharString,
			getUUIDOfGroup: getUUIDOfGroup,
			setSharedGroupData: setSharedGroupData
		};
		


    function createChars(){
		var string = '';
		// using ASCII code for A, Z , 1 and 9
		var BEGIN_CHAR = 97; 
		var END_CHAR = 122; 
		var BEGIN_NUM = 48; 
		var END_NUM = 57;  
	
		for (var i = 0, ch = BEGIN_CHAR; i < 26 && ch <= END_CHAR; i++, ch++) {
			string += String.fromCharCode(ch);
		}
	
		for (var i = 26, ch = BEGIN_NUM; i < 36 && ch <= END_NUM; i++, ch++) {
			string += String.fromCharCode(ch);
		}
		return string;
		
	}

	function generateCharString (interval, length){
		var alphaNumeric = createChars();
		var position = 0;
		var secret = '';
	
		for (var index = 0; index < length; index++) {
		  if ((position + interval) >= alphaNumeric.length) {
			position = 0;
			interval++;
		  }
	
		  position += interval;
		  secret += alphaNumeric[position];
		}
	
		return secret;
		
	};
}]);