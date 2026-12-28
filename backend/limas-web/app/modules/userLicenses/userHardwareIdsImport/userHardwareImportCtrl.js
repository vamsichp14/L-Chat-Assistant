
angular.module('userLicenses').
	controller('userHardwareIdImportCtrl', ['$scope', '$rootScope', '$location', '$log', 'dialogs', 'UserService','sharedIDService',
		function ($scope, $rootScope, $location, $log, dialogs, UserService,sharedIDService) {

			//Declare scope variables
			$scope.user = null;
			$scope.hardwareID = null
			$scope.oldUserHardwareIds = [];
			$scope.selectedFile = null;
			$scope.fileReader = null;
			$scope.hardwareIds = [];
			$scope.isImportUserHardwareIdSuccessfull = false;
			$scope.oldUser = null;



			$scope.SetUserForHardwareIdModal = function (userID) {
				var uuidOfGroup = sharedIDService.getUUIDOfGroup(userID);
				UserService.getUserByID(uuidOfGroup, function (user) {
					$scope.oldUser = user;
					$scope.user = $scope.oldUser;
					$scope.isImportUserHardwareIdSuccessfull = false;
					$scope.userGroup = jQuery.extend(false, {}, user.group);

				},
					function (errorMessage) {
						dialogs.error('Failed to request user from server', getServerErrorMessage(errorMessage))
					});
			}


			$scope.applySettings = function () {

				UserService.updateUser($scope.userGroup, $scope.oldUser, $scope.user, null,
					function (errorMessage) { dialogs.error('Failed to update user settings', getServerErrorMessage(errorMessage)) });
				$scope.isImportUserHardwareIdSuccessfull = true;
			}

			$scope.setSelectedFile = function (event) {
				if (event.target.files.length == 0)
					return;

				var file = event.target.files[0];
				$scope.$apply(function () {
					$scope.selectedFile = file;
				});
			};


			$scope.import = function () {
				$scope.hardwareIds = [];
				$scope.fileReader = new FileReader();
				try {
					$scope.fileReader.onload = (function (e) {
						var array = readJsonFromExcelFile($scope.fileReader);
						if (!(array.length == 0 || array.length == undefined)) {
							array.forEach(function (sheet) {
								sheet.forEach(function (hardwareIdObj) {
									if (importedHardwareIdValidation(hardwareIdObj)) {
										$scope.hardwareIds.push(hardwareIdObj);
									}
								})
							})
							addToExistingUserHardwareIds();
						} else {
							resetFileInput();
							dialogs.error('Error', 'Unable to read user hardware ids from file.');
							$scope.isImportUserHardwareIdSuccessfull = false;
							$scope.hideUpdateUserConfirmationModal();
							return;
						}

					})

					$scope.fileReader.readAsArrayBuffer($scope.selectedFile);
				}
				catch (e) {
					resetFileInput();
					dialogs.error('Error', 'Unable to read user hardware ids from file.');
					return;
				}

			}

			function readJsonFromExcelFile(fileReader) {
				var arrayBuffer = fileReader.result;
				var data = new Uint8Array(arrayBuffer);
				var arr = new Array();
				for (var i = 0; i != data.length; ++i) {
					arr[i] = String.fromCharCode(data[i]);
				}
				var bstr = arr.join("");
				var workbook = XLSX.read(bstr, { type: "binary" });
				var worksheet = [];
				//get all sheets from workBook
				workbook.SheetNames.forEach(function (name) {
					worksheet.push(workbook.Sheets[name])
				});
				var array = [];
				//read json from sheets
				worksheet.forEach(function (element) {
					array.push(XLSX.utils.sheet_to_json(element, { raw: true }))
				});
				return array;
			}

			function importedHardwareIdValidation(hardwareIdObj){
				if(hardwareIdObj == undefined ||hardwareIdObj.hardwareId == undefined ||hardwareIdObj.hardwareId ==''||hardwareIdObj.hardwareId==' '){
					return false;
				}
				return true;

			}

			function addToExistingUserHardwareIds() {
				var hardwareIdsSet = new Set();
				hardwareIdsSet = new Set($scope.hardwareIds.map(function(hardwareId) {
					return  hardwareId.hardwareId;
				}));
				hardwareIdsSet.forEach(function (importedHardwareId) {
					var hardwareIdObj = $scope.user.hardwareIds.filter(function(hardwareId) {
						 return hardwareId.hardwareId == importedHardwareId;
					});
					if (!hardwareIdObj.length) {
						$scope.user.hardwareIds.push({hardwareId:importedHardwareId});
					}
				})

				if (hardwareIdsSet.size) {
					//call to update user
					$scope.applySettings();
				}
				//reset file input
				resetFileInput();
			}

			function resetFileInput() {
				$scope.selectedFile = null;
				angular.element("input[type='file']").val(null);
			}

			$scope.hideUpdateUserConfirmationModal = function () {
				$('#userHardwareIdImportCtrl').modal('hide');
			}

		}]);