angular
		.module('limasApp')
		.

		directive(
				"userGroups",
				function() {

					return {
						templateUrl : "directives/userGroups/userGroupsTemplate.html",
						transclude : true,
						restrict : "ECMA",
						replace : false,
						scope : {
							selectedValue : "=selected", // pass an array in case of multi selection
							usergroupfilter : "=usergroupfilter",
							filtercustomerconfig : "=filtercustomerconfig",
							groupsectionheight : "=groupsectionheight",
							readonly : "@readonly",
							nodelete : "@nodelete", // this should be combined with readonly (e.g. readonly, add, delete) but to risky to do the change now
							treeid : "@treeid",
							showNumberOfUsers: "@showNumberOfUsers",
							disableSelections: "=disableSelections",
							showSearchInput: "@showSearchInput",
							required: "@required"
							},
						controller : ['$scope', '$rootScope', '$log', 'UserGroupService', 'dialogs','sharedIDService', function($scope, $rootScope, $log, UserGroupService, dialogs,sharedIDService) {
							
//							$scope.groupsectionheight = 160;
							
							$scope.userGroups = UserGroupService.getUserGroups();
							sharedIDService.setSharedGroupData($scope.userGroups);
							findChildGroups($scope.userGroups);
							function findChildGroups(parent){
								$.each(parent, function( index, value ) {
									if(value.children.length!=0){

										findChildGroups(value.children);
									}else{
										value.showSubGroups = true;
									}

								});
								sortGroups(parent);
								$scope.userGroup=parent;
							};
							function sortGroups(parent){
								parent.sort(function(a,b){

									var nameA=a.name.toLowerCase(),nameB=b.name.toLowerCase();
									if(nameA<nameB)
										return -1;
									if(nameA>nameB)
										return 1;
									return 0;
								});
							};

						    $scope.options = {
						    		dragStop: function(parameters) {
						    			var newParent = null;
						    			if (parameters.dest.nodesScope.$nodeScope != null)
						    				newParent = parameters.dest.nodesScope.$nodeScope.$modelValue;
						    			
						    			var oldParent = null;
						    			if (parameters.source.nodeScope.$parentNodeScope != null)
						    				oldParent = parameters.source.nodeScope.$parentNodeScope.$modelValue;
						    			
						    			var sourceGroup = parameters.source.nodeScope.$modelValue;						    			

						    			if (newParent != null)
						    				$log.debug('Element ' + sourceGroup.name + ' dragged to element ' + newParent.name + ' at index ' + parameters.dest.index);
						    			else
						    				$log.debug('Element ' + sourceGroup.name + ' dragged to bottom at index ' + parameters.dest.index);
						    			
						    			UserGroupService.moveUserGroup(sourceGroup, oldParent, newParent, parameters.dest.index, null, 
						    					function(errorCode){
						    						dialogs.error('Failed to move user group', getServerErrorMessage(errorCode));
						    						
						    			});
						    		},


									beforeDrag: function(sourceNodeScope) {
										return $scope.nodelete !== 'true';

									}
						    };
						
						    $scope.isRoot = function(userGroup) {
								return userGroup.parent == null;
							}
						    
					       $scope.removeUserGroup = function (scope) {
					    	   var userGroup = scope.activeNode;
					    	   
					    	   var dlg = dialogs.confirm("Delete user group", "Confirm to delete user group '" + userGroup.name + "'")
								dlg.result.then(function(btn){
									var parent = null;
									if (scope.$nodeScope.$parentNodeScope != null)
										parent = scope.$nodeScope.$parentNodeScope.$modelValue;
									
									UserGroupService.deleteUserGroup(parent,  userGroup, function() {
										scope.remove();	
									},
									function(errorCode) {
										dialogs.error('Failed to delete user group', getServerErrorMessage(errorCode));
										UserGroupService.getUserGroups(function(userGroups) {$scope.userGroups = userGroups})
									});
							        
								});
					    	   
					    	   
					        };					        							

							$scope.toggleIcon = function(scope, node){
								var arrowState = scope.$$watchers[0].last;
								if(node.showSubGroups === undefined){
									node.showSubGroups = false;
								}
								if(arrowState['glyphicon glyphicon-triangle-bottom'] === false){
									node.showSubGroups = true;
								} else{
									node.showSubGroups = false;
								}
								scope.toggle();
							}
							
							$scope.collapseAll = function() {

								for(var i=0; i<$scope.userGroups.length; i++){
									// Makes the status of the all groups to false, so that it will collapse
									changeSubGroupStatus($scope.userGroups[i], false);
								}
								// Emit an event to collapse the sub groups.
								$scope.$broadcast('angular-ui-tree:collapse-all')
							};

							$scope.expandAll = function() {

								for(var i=0; i<$scope.userGroups.length; i++){
									// Makes the status of the all groups to true, so that it will expand
									changeSubGroupStatus($scope.userGroups[i], true);
								}
								// Emit an event to expand all the groups
								$scope.$broadcast('angular-ui-tree:expand-all');
							};

							var changeSubGroupStatus = function(groupToExpand, status){
								if(groupToExpand.children.length === 0){
									// Makes the last child property true, so that drag and drop can work/
									 groupToExpand.showSubGroups = true;
									 return;
									}
								groupToExpand.showSubGroups = status;
								var childrens = groupToExpand.children;
								for(var i=0; i<childrens.length; i++){
									changeSubGroupStatus(childrens[i], status);
								}								
							}

							$scope.toggleActiveUserGroup = function(userGroup) {
								
								if ($scope.disableSelections === true)
									return;
								
								if( Object.prototype.toString.call( $scope.selectedValue ) === '[object Array]' ) {
									var selectedGroup = $scope.selectedValue.find( function(selectedGroup){return selectedGroup.id == userGroup.id});
									if (selectedGroup)
										$scope.selectedValue.remove(selectedGroup)
									else
										$scope.selectedValue.push(userGroup);

								}
								else {
									if ($scope.selectedValue == null || $scope.selectedValue.id != userGroup.id)
										$scope.selectedValue = userGroup;										
									else if (!$scope.required || $scope.selectedValue.id != userGroup.id){										
											$scope.selectedValue = null;
									}
										
								}
								
								
							}

							/** 
							 * User group filter
							*/
							$scope.usergroupfilter = '';
							this.expanded = false;
							$scope.$watch('usergroupfilter', function() {
								if ($scope.usergroupfilter == '')
									return;

								$scope.expandAll();     
							});

							
							$scope.userGroupFilterFn = function(userGroup) {
								
								// do not show user groups with flag isCustomerConfig in case we are
								// a licensing server or the attribute is-customer-config was set to true
								if (userGroup.isCustomerConfig) {

									if ($scope.filtercustomerconfig || (typeof $scope.filtercustomerconfig == 'undefined' && $rootScope.isLicensingServer))
										return false;
									
								}
									
								
								if ($scope.usergroupfilter == '')
									return true;

								return !isUserGroupFiltered(userGroup);

							};
							
							function nameFilterMatches(userGroup) {
								return userGroup.name.toLowerCase().indexOf(
										$scope.usergroupfilter.toLowerCase()) >= 0;
							}

							function isUserGroupFiltered(userGroup) {
								if (nameFilterMatches(userGroup))
									return false;

								for (var i = 0; i < userGroup.children.length; i++) {
									if (!isUserGroupFiltered(userGroup.children[i]))
										return false;
								}

								return true;
							}
							
							$scope.showUserGroups = true;
							$scope.toggleShowUserGroups = function() {
								$scope.showUserGroups = !$scope.showUserGroups;
							}
							
							$scope.isNodeSelected = function(node) {
								
								if (!$scope.selectedValue)
									return false;
								
								if( Object.prototype.toString.call( $scope.selectedValue ) === '[object Array]' ) {
								    return $scope.selectedValue.find(function(group){return group.id == node.id}) != null;
								}
								else {
									return $scope.selectedValue.id == node.id;	
								}
													
								
							}
							
					        $scope.editGroupNewName = '';
					        $scope.editGroupComment = '';
					        $scope.editGroup = {};
					        
					        $scope.editGroupName = function(group) {
					        	$scope.editGroup = group;
					        	$scope.editGroupNewName = group.name;
					        	$scope.editGroupComment = group.comment;
					        }
					        
					        $scope.isEdit = function(node) {
					        	return node == $scope.editGroup;
					        }
					        
					        $scope.applyNewName = function() {
					        	
					        	UserGroupService.updateUserGroup($scope.editGroup, this.editGroupNewName, this.editGroupComment, null, 
									function(errorCode) {
										dialogs.error('Failed to rename user group', getServerErrorMessage(errorCode));
									})
					        	
					        	$scope.editGroupNewName = '';
					        	$scope.editGroupComment = '';
						        $scope.editGroup = {};
					        }
					        $scope.discardNewName = function() {
					        	$scope.editGroupNewName = '';
						        $scope.editGroup = {};
					        }
					        
					        $scope.getTreeNodeClass = function(node, activeNode) {
					        	if ($scope.isNodeSelected(node)) {
				        			return 'tree-node-color-selected';
					        		
					        	}else {
					        		
					        		if (node == activeNode) {
					        			return 'tree-node-color-active';
					        		}
					        		else if ($scope.usergroupfilter != '' && nameFilterMatches(node)) {
					        			return 'tree-node-color-match-filter';
					        		}
					        		else {
					        			return 'tree-node-color';
					        			
					        		}
					        		
					        		
					        	}
					        }
					        
					        /**
					         * Update heigth of user group section
					         */
					        $scope.$watch('groupsectionheight', function(newValue, oldValue) {
					        	
					        	var elem = angular.element($("#" + $scope.treeid ))
					        	if (elem.length == 0)
					        		return;

					        	elem[0].style.height = $scope.groupsectionheight + 'px';
					        	
							})
							
							$scope.$on('$routeChangeStart', function($event, next, current) { 
									var currentTemplateUrl = current.loadedTemplateUrl;
									if(currentTemplateUrl.includes('userGroups') || currentTemplateUrl.includes('userLicenses')){
										for(var i=0; i<$scope.userGroups.length; i++){
											$scope.userGroups[i].showSubGroups = false;
										}										
									}
								  });
					        
						}]
					};

				});