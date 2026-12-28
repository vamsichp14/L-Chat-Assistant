(function (window) {
  window.environment = window.environment || {};
  	
  // Define backend server url:
  window.environment.backend_url      = 'http://munvmlimas02:8080/limasserver/limas/api/';
  window.environment.adapter_url      = 'http://munvmlimas02:8080/limasadapter/';
  window.environment.web_url          = 'http://munvmlimas02:8080/limasweb/';
    
  // Whether or not to enable debug mode
  // Setting this to false will disable console output
  window.environment.enableDebug = true;
}(this));