/**
 * 
 */
angular.module('userLicenses').


	controller('gdprImportCtrl', ['$scope', '$rootScope', 'dialogs', 'UserService',
	    function ($scope, $rootScope, dialogs, UserService) {	
		
		$scope.isFileImport = false;
		$scope.gdprUpdate = {};
		
		$scope.user = undefined;
		$scope.userExists = false;
		
		$scope.userExists = function() {
			return $scope.user != null;
		}
		
		$scope.setID = function(Id) {
			$scope.gdprUpdate = undefined;
			$scope.$apply(function() {
				// if Id is not set, configure the dialog to import GDPR Data from file
				if (typeof Id == 'undefined') {
					$scope.isFileImport = true;
				}
			});
		};
		

		function init() {
			
			UserService.getUserByMail($scope.gdprUpdate.email, function(user) {
				$scope.user =  user;
				$scope.userExists = true;
			},
			function(errorCode){ // user not found!
				$scope.user = null
				$scope.userExists = false;
			});			
		}
		$scope.updateUser = function() {
			$scope.user.gdprConsent.status = $scope.gdprUpdate.gdprConsentStatus;
			UserService.updateUser($scope.user.group, $scope.user, $scope.user, null,
					 function(errorMessage) { dialogs.error('Failed to update user settings', getServerErrorMessage(errorMessage))
				});
			};
	
        /**
         * Import license request
         */
		$scope.setSelectedFile = function(event){
			if (event.target.files.length == 0)
				return;
			
	        var file = event.target.files[0];
	        $scope.$apply(function() {
	        	$scope.selectedFile = file;
	        });
	    };
	    
        $scope.selectedFile = null;		
		
		function getGdprDataFromFile(data) {
			 if (data == null || typeof data.OfflineGdprUpdate == 'undefined') {
	            	 dialogs.error('Error','Unable to read GDPR data from file.');
	            	 return;
	             }
	             
	             $scope.$apply(function() {
					
					// check if gdprOperation is present in the file. otherwise abort
	            	 if (!data.OfflineGdprUpdate.email || !data.OfflineGdprUpdate.gdprOperation || !data.OfflineGdprUpdate.gdprConsentStatus) {
							dialogs.error('Abort import','Please import the GDPR file!');
		            	 	return;
						}

					// email, gdprConsentStatus, comments, gdprOperation
		            $scope.gdprUpdate = new GdprUpdate(
		            		data.OfflineGdprUpdate.email,
							data.OfflineGdprUpdate.gdprConsentStatus,
							data.OfflineGdprUpdate.comments,
							data.OfflineGdprUpdate.gdprOperation
						);
	             });

				 init();
		}

		/**
		 * Converts an array buffer to a string
		 *
		 */
		function arrayBufferToString(buf, callback) {
			var bb = new Blob([new Uint8Array(buf)]);
			var f = new FileReader();
			f.onload = function(e) {
				callback(e.target.result);
			};
			f.readAsText(bb);
		}

        $scope.import = function(){
			try{

			  if (FileReader.prototype.readAsBinaryString) {
				r = new FileReader();
              	r.onloadend = function(e){					
					var data = null;
					try{
						if(typeof JSON.parse(e.target.result) == "object"){
							data = JSON.parse('{"OfflineGdprUpdate":'+e.target.result+'}');
							getGdprDataFromFile(data);
						}else{
							var x2js = new X2JS();
							data = x2js.xml_str2json( e.target.result );
							getGdprDataFromFile(data);
						}
					}catch(err){
						var x2js = new X2JS();
						data = x2js.xml_str2json( e.target.result );
						getGdprDataFromFile(data);
					}
              	};
				  r.readAsBinaryString($scope.selectedFile);
			  }
			  else {
				r = new FileReader();
              	r.onloadend = function(e){

					var uint8Arr = new Uint8Array(e.target.result);
					var str = String.fromCharCode.apply(null, uint8Arr);

					var x2js = new X2JS();
					var data = x2js.xml_str2json( str );

					getGdprDataFromFile(data);
              	};

				  r.readAsArrayBuffer($scope.selectedFile);
			  }
              
			}
			catch (e) {
				dialogs.error('Error','Unable to read GDPR data from file.');
				return;
			}

        };
        

		$scope.getUserDetailStyle = function(property) {
			if (!$scope.user || !$scope.gdprUpdate || $scope.user[property] == $scope.gdprUpdate[property])
				return {'color':'white'};
			else
				return {'color':'#D7DF00'};
			
		}

        /**
         * Verification
         * 
         */
        $scope.stepVerifications = [verifyStep1, verifyStep2];
        $scope.curentVerification = null;
        $scope.hasErrors = function() {
        	if ($scope.curentVerification == null)
        		return false;
       
        	return !$scope.curentVerification();
        }
        
		$scope.setStep = function(step) {
			$scope.step = step;
			$scope.$apply(function() {  
			    $scope.curentVerification = $scope.stepVerifications[step-1];
			 
			});
		}
		
		function verifyStep1() {
			if ($scope.gdprUpdate == null || !$scope.gdprUpdate.email || $scope.gdprUpdate.email.length == 0 ) 
				return false;
			
			return true;
		}
          
		function verifyStep2() { 
			return $scope.userExists;
			
		}
	}]);