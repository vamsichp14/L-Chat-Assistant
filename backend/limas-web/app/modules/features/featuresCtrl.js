/**
 * 
 */
angular.module('features').

	config(['$routeProvider', function($routeProvider) {
	  $routeProvider.when('/features', {
	    templateUrl: 'modules/features/features.html',
	    controller: 'featuresCtrl'
	  });
	}]).

	controller('featuresCtrl', ['$scope', '$log','$sce', 'dialogs', 'LimasVMService', 'FeatureService','sharedIDService',
	    function ($scope,$log,$sce,dialogs,LimasVMService,FeatureService,sharedIDService) {

		$scope.features = undefined;
		
		function getFeatures() {
			FeatureService.getFeatures(function(features){
				$scope.features = features;
				sharedIDService.setSharedDataFeature($scope.features);
				$scope.features.sort(function(a,b){
    				var nameA=a.name.toLowerCase(),nameB=b.name.toLowerCase();
    				if(nameA<nameB)
    					return -1;
    				if(nameA>nameB)
    					return 1;
    				return 0;
    			});
			},
			function(errorMessage) {
				dialogs.error('Failed to request featues from server', getServerErrorMessage(errorMessage));
			});
		}
		
		getFeatures();
		
		$scope.orderPredicate = function(feature) {
	    	return feature.name;
	    }
		
		$scope.orderPredicateVersions = function(version) {
	    	return version.featureVersion;
	    }

		$scope.orderPredicateAccessLevel = function(accessLevel) {
	    	return accessLevel.accessLevelId;
	    }

		 $scope.setActiveVersion = function(version) {
	    	$scope.activeVersion = version;
	    	$scope.setVersionDetailsTooltip(version);
	    }

		/**
		 * FILTERS
		 */
		$scope.featureFilter = '';
		$scope.updateFilter = {id:1, name:'No filter'};
		$scope.updateFilters = [{id:1, name:'No filter'}, {id:2, name:'Data Update'}, {id:3, name:'Application Update'}, {id:4, name:'Both'}];
		
		
		// reset filter settings:
		$scope.clearFilter = function () {
			
			// user filter
			$scope.featureFilter = '';
			$scope.updateFilter = {id:1, name:'No filter'};
		}
		
        $scope.featureFilterFn = function(feature)
        {
        	
        	if ($scope.featureFilter == '' && $scope.updateFilter.id == $scope.updateFilters[0].id )
        		return true;
        	
        	return !isFeatureFiltered(feature);
        };	     
        
		function getParentFeatures(feature) {
			if (feature.parent == null)
				return [];
			else
				return getParentFeatures(feature.parent).concat( feature.parent );
		}

        
        function isFeatureFiltered(feature) {
        	
			// feature name filter is active:
			if ($scope.featureFilter != '') {

				// check if the filter string is containted in the feature or in one of its parents:
				if (feature.name.toLowerCase().indexOf($scope.featureFilter.toLowerCase()) >= 0)
        			return false;

				// check if the filter string is contained in one of the parent features:
				var parentNotFiltered = false;
				var parentFeatures = getParentFeatures(feature);
				parentFeatures.forEach(function(parent) {
					if (parent.name.toLowerCase().indexOf($scope.featureFilter.toLowerCase()) >= 0)
        				parentNotFiltered = true;
				})

				if (parentNotFiltered == true)
					return false;


			} 

        	switch($scope.updateFilter.id) {
        	case 2: // data update
        		var versionFound = false;
        		for (var i = 0; i < feature.featureVersion.length; i++) {
        			var version = feature.featureVersion[i];
        			if (version.updateFileReference != null && version.dataUpdate) {
        				versionFound = true;
        				break;
        			}
        		}
        		
        		if (versionFound)
        			return false;
        		
        		break;
    
        	case 3: // application update
        		var versionFound = false;
        		for (var i = 0; i < feature.featureVersion.length; i++) {
        			var version = feature.featureVersion[i];
        			if (version.updateFileReference != null && !version.dataUpdate) {
        				versionFound = true;
        				break;
        			}
        		}
        		
        		if (versionFound)
        			return false;
        		
        		break;
        		
           	case 4: // both
        		var versionFound = false;
        		for (var i = 0; i < feature.featureVersion.length; i++) {
        			var version = feature.featureVersion[i];
        			if (version.updateFileReference != null) {
        				versionFound = true;
        				break;
        			}
        		}
        		
        		if (versionFound)
        			return false;        	
        		
        		break;
            		
        	}
        	
        	// walk down the tree
        	for (var i = 0; i < feature.children.length; i++) {
        		if (!isFeatureFiltered(feature.children[i]))
        			return false;
        	}

        	return true;
        }
        
		
		
		/**
		 * Tree actions
		 */
        $scope.options = {
        		dragStop: function(parameters) {
        			var source = parameters.source.nodeScope.$modelValue;
        			if(source.isCustomerConfig!= true){   
        				var oldParent = null;
        				if (parameters.source.nodeScope.$parentNodeScope != null) {
        					oldParent = parameters.source.nodeScope.$parentNodeScope.$modelValue;
        				}
        				var newParent = null
        				if (parameters.dest.nodesScope.$nodeScope != null) {
        					newParent = parameters.dest.nodesScope.$nodeScope.$modelValue;                       

        					$log.debug('Element ' + source.name + ' dragged to element ' + newParent.name + ' at index ' + parameters.dest.index);   
        				}               
        				else {
        					$log.debug('Element ' + source.name + ' dragged to bottom at index ' + parameters.dest.index);   
        				}

        				if(newParent != null){
        					if(newParent.isCustomerConfig != true){
        						if (newParent != oldParent)
        							FeatureService.moveFeature(source, oldParent, newParent, parameters.dest.index);
        					}
        				}else{
        					if (newParent != oldParent)
        						FeatureService.moveFeature(source, oldParent, newParent, parameters.dest.index);
        				}
        			}
        		}
        };
	
       $scope.removeFeature = function (scope) {
    	   
    	   var feature = scope.activeNode;
    	   if (scope.$parent)
    		   var parentFeature = scope.$parent.activeNode;
    	   
    	   var dlg = dialogs.confirm("Delete feature", "Confirm to delete feature '" 
						+ feature.name 
						+ "'");
			dlg.result.then(function(btn){
				FeatureService.deleteFeature(parentFeature, feature, function(result) {
					$scope.features.remove(feature);	
				},
				function(errorMessage) {
					dialogs.error('Failed to delete feature', getServerErrorMessage(errorMessage));
				});
				
			});

    	   
         
        };

        $scope.toggle = function (scope) {
          scope.toggle();
        };

        $scope.isRootNode = function(scope ) {
        	return  scope.$nodeScope.$parentNodeScope == null;
        }
        
        var getRootNodesScope = function() {
            return angular.element(document.getElementById("feature-tree-root")).scope();
	      };
	
	      $scope.collapseRoot = function(scope) {
	        scope.collapse();
	      };
	
	      $scope.expandRoot = function(scope) {
	        scope.expand();
	      };		
	      	      
	        $scope.activeNode = null;
	        $scope.showEditIcons = function(node) {
//	        	$log.info('active node: ' + node.name);
	        	$scope.activeNode = node
	        }
	        
	        
	    /**
		 * Versions
		 */
	    $scope.deleteVersion = function(feature, version) {

    		 var dlg = dialogs.confirm("Delete feature version", "Confirm to delete feature version '" 
   						+ version.featureVersion 
   						+ "'");
				dlg.result.then(function(btn){
					FeatureService.deleteVersion(feature, version, null, function(errorMessage) {
						dialogs.error('Failed to delete version', getServerErrorMessage(errorMessage));
					});
				});

	    	
	    }
	    
	    $scope.downloadUpdate = function(feature, version) {
	    	// only execute download if the feature is a subfeature (data update)
	    	// should not download application updates
	    	if (feature.parent != null) {
	    		FeatureService.downloadUpdate(feature, version, null, function(errorMessage) {
	    			dialogs.error('Failed to download update', getServerErrorMessage(errorMessage));
	    		});
	    	}
	    }
	    
	    $scope.activeVersion = undefined;
	    
	    $scope.setActiveVersion = function(version) {
	    	$scope.activeVersion = version;
	    	$scope.setVersionDetailsTooltip(version);
	    }
	    
	    $scope.versionDetailsTooltip = undefined
	    
	    $scope.setVersionDetailsTooltip = function(version) {
	    	if (version.updateFileReference && version.updateFileReference != '')
	    		$scope.versionDetailsTooltip = $sce.trustAsHtml(
	    				'<p>File: ' + version.updateFileReference + '</p>' 
	    				+ '<p>Uploaded by: ' + version.systemUser.userName + '</p>' 
	    				+ '<p>Update Comments: '+ version.updateComment + '</p>'
	    		);
	    	else
	    		$scope.versionDetailsTooltip = $sce.trustAsHtml('<p>No update file available for this version</p>')
	    }


	    /**
		 * Access Level
		 */
	    $scope.deleteAccessLevel = function(feature, accessLevel) {

    		 var dlg = dialogs.confirm("Delete access level", "Confirm to delete access level '" 
   						+ accessLevel.accessLevelName 
   						+ "'");
				dlg.result.then(function(btn){
					FeatureService.deleteAccessLevel(feature, accessLevel);
				});

	    	
	    }
	    
	    $scope.activeAccessLevel = undefined;


		$scope.isReadOnly = function(feature) {
			return feature.isCustomerConfig == true;
		}

		/**
		 * Tooltips
		 */
		$scope.getAddChildFeautreButtonTooltip = function(feature) {
			
			if (feature.featureVersion.length == 0)
				return "Add child feature disabled - no feature version defined"
			else
				return "Add child feature"
		}

		$scope.getDeleteVersionButtonTooltip = function(feature, version) {

			if (feature.featureVersion.length == 1)
				return "Delete version disabled - at least one version must be defined"
			else
				return "Delete version"

		}

		/**
		 * Show/hide feature details
		 */
		$scope.toggleShowFeatureDetails = function(feature) {
			if (FeatureService.getShowFeatureDetails().has(feature))
				FeatureService.getShowFeatureDetails().delete(feature)
			else
				FeatureService.getShowFeatureDetails().add(feature)
		}

		$scope.showFeatureDetails = function(feature) {
			return FeatureService.getShowFeatureDetails().has(feature)
		}

	        		         
	}]);