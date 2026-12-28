/** @constructor */
var LoginPage = function() {
	this.nameInput = element(by.model('credentials.userName')) 
	this.passwordInput = element(by.model('credentials.password'))
	this.logInButton = element(by.id('logInButton'))
	this.logOutButton = element(by.id('logoutButtonId'))

  this.get = function() {
	browser.get('http://localhost:8000/app');
  };

  this.setName = function(name) {
	  this.nameInput.clear().sendKeys(name);
  };
  
  this.setPassword = function(password) {
	  this.passwordInput.clear().sendKeys(password);
  };
  
  this.login = function() {
	  this.logInButton.click();
  }

  this.logout = function() {
	  this.logOutButton.click();
  }
  
  
  this.loginAsAdmin = function() {
	    this.setName('user')
		this.setPassword('password')
		this.login()
	}

	this.loginAsSuperuser = function() {
		
		this.setName('superuser')
		this.setPassword('password')
		this.login()
	}
  

};

module.exports = LoginPage;