angular
.module('limasApp')
.directive("dateInput",
	function() {

		return {
			templateUrl : "directives/dateInput/dateInputTemplate.html",
			transclude : true,
			restrict : "ECMA",
			replace : false,
			scope : {
				modelelement : "=modelelement",
				disabled : "=disabled",
				btncolor : "@btncolor",
				appendtobody: "@appendtobody",
				rightaligne : "@rightaligne",

			},
			controller : [ '$scope', '$locale',function($scope, $locale) {
				$scope.datePopup = {
						opened: false
						};
					
				$scope.openDatePopup = function() {
						$scope.datePopup.opened = true;
				};
					
				$scope.dateOptions = {
					dateDisabled: false,
					formatYear: 'yyyy',
					startingDay: 1 // monday
				};
					
				$scope.format = $locale.DATETIME_FORMATS.mediumDate;

				$scope.getBtnColor = function () {
					if ($scope.btncolor)
						return { color : $scope.btncolor };
					else
						return { color : 'white' }; // default color	
				}

			}]
		};

	});