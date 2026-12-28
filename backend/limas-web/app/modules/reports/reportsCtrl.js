/**
 * report controller
 */
angular.module('reports').

	config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/reports', {
	    templateUrl: 'modules/reports/reports.html',
	    controller: 'reportsCtrl'
	  });
	}]).

controller('reportsCtrl', [function() {
    this.tab = 1;

    this.setTab = function (tabId) {
        this.tab = tabId;
    };

    this.getTab = function () {
        return this.tab;
    };
}]);

