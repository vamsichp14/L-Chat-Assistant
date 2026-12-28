describe('System Users page', function () {

	var LoginPage = require('./pageObjects/LoginPage.js');
	var NavBarPage = require('./pageObjects/NavBarPage.js');
	var EditSystemUserDialog = require('./pageObjects/EditSystemUserDialog.js');
	var SystemUsersPage = require('./pageObjects/SystemUsersPage.js');

	var loginPage = undefined;
	var systemUsersPage = undefined;

	beforeEach(function () {

		loginPage = new LoginPage()
		systemUsersPage = new SystemUsersPage();
		navBarPage = new NavBarPage();

		systemUsersPage.get()
		loginPage.loginAsAdmin()

	});

	afterEach(function () {
		browser.sleep(500)
		loginPage.logout();
	});

	it('should present filters', function () {
		expect(systemUsersPage.userNameFilter.isPresent()).toBe(true);
		expect(systemUsersPage.firstNameFilter.isPresent()).toBe(true);
		expect(systemUsersPage.secondNameFilter.isPresent()).toBe(true);
		expect(systemUsersPage.eMailFilter.isPresent()).toBe(true);
		expect(systemUsersPage.companyFilter.isPresent()).toBe(true);
		expect(systemUsersPage.roleFilter.isPresent()).toBe(true);
		expect(systemUsersPage.profilesFilter.isPresent()).toBe(true);
		expect(systemUsersPage.userGroups.isPresent()).toBe(true);


	});

	it('should present actions', function () {
		expect(systemUsersPage.addButton.isPresent()).toBe(true);
	});

	it('should present a list of system users', function () {

		systemUsersPage.getSystemUsers().count().then(function (numOfUsers) {

			expect(systemUsersPage.getSystemUsers().count()).toBeGreaterThan(0);


			systemUsersPage.getSystemUsers().then(function (users) {

				expect(users.length).toBe(numOfUsers);
				users.forEach(function (user) {
					expect(user.getText()).not.toBe('');
				})

			});
		})
	});



	it('should allow to create and delete an administrator', function () {

		systemUsersPage.getSystemUsers().count().then(function (originalNumOfUsers) {

			var editSystemUserDialog = new EditSystemUserDialog();

			systemUsersPage.addButton.click();
			browser.sleep(500)

			// we expect that a editSystemUserDialog has popped up:
			expect(editSystemUserDialog.header.getText()).toBe('Create SystemUser')
			expect(editSystemUserDialog.nameInput.isPresent()).toBe(true)

			// ensure that the apply button is disabled by default:
			expect(editSystemUserDialog.applyButton.getAttribute('disabled')).toBe('true')

			// enter username, email and password and ensure that the apply button is enabled
			editSystemUserDialog.setText(editSystemUserDialog.nameInput, '_test_user_' + originalNumOfUsers);
			expect(editSystemUserDialog.applyButton.getAttribute('disabled')).toBe('true')

			editSystemUserDialog.setText(editSystemUserDialog.eMailInput, 'test_user@test.de');
			expect(editSystemUserDialog.applyButton.getAttribute('disabled')).toBe('true')

			editSystemUserDialog.setText(editSystemUserDialog.password, '$MyPassword01');
			expect(editSystemUserDialog.applyButton.getAttribute('disabled')).toBe('true')

			editSystemUserDialog.setText(editSystemUserDialog.passwordRepeat, '$MyPassword01');
			expect(editSystemUserDialog.applyButton.getAttribute('disabled')).toBe(null)

			editSystemUserDialog.setText(editSystemUserDialog.firstNameInput, 'test_firstName');
			editSystemUserDialog.setText(editSystemUserDialog.lastNameInput, 'test_lastName');
			editSystemUserDialog.setText(editSystemUserDialog.companyInput, 'test_company');

			// apply changes
			editSystemUserDialog.apply();
			expect(systemUsersPage.getSystemUsers().count()).toBe(originalNumOfUsers + 1);

			// verify user properties:
			var newUser = systemUsersPage.getSystemUserByUsername('_test_user_' + originalNumOfUsers);
			expect(newUser.element(by.binding('getRoleName(systemUser)')).getText()).toBe('Administrator');
			expect(newUser.element(by.binding('systemUser.userName')).getText()).toBe('_test_user_' + originalNumOfUsers);

			// delete a user
			systemUsersPage.deleteSystemUser(newUser);

			expect(systemUsersPage.getSystemUsers().count()).toBe(originalNumOfUsers);

		});
	});

	it('should allow to create a superuser', function () {

		systemUsersPage.getSystemUsers().count().then(function (originalNumOfUsers) {

			var editSystemUserDialog = new EditSystemUserDialog();

			systemUsersPage.addButton.click();
			browser.sleep(500)

			// we expect that a editSystemUserDialog has popped up:
			expect(editSystemUserDialog.header.getText()).toBe('Create SystemUser')
			expect(editSystemUserDialog.nameInput.isPresent()).toBe(true)

			// ensure that the apply button is disabled by default:
			expect(editSystemUserDialog.applyButton.getAttribute('disabled')).toBe('true')

			// enter username, email and password and ensure that the apply button is enabled
			editSystemUserDialog.setText(editSystemUserDialog.nameInput, 'test_user_' + originalNumOfUsers);
			expect(editSystemUserDialog.applyButton.getAttribute('disabled')).toBe('true')

			editSystemUserDialog.setText(editSystemUserDialog.eMailInput, 'test_user@test.de');
			expect(editSystemUserDialog.applyButton.getAttribute('disabled')).toBe('true')

			editSystemUserDialog.setText(editSystemUserDialog.password, '$MyPassword01');
			expect(editSystemUserDialog.applyButton.getAttribute('disabled')).toBe('true')

			editSystemUserDialog.setText(editSystemUserDialog.passwordRepeat, '$MyPassword01');
			expect(editSystemUserDialog.applyButton.getAttribute('disabled')).toBe(null)

			editSystemUserDialog.setText(editSystemUserDialog.firstNameInput, 'test_firstName');
			editSystemUserDialog.setText(editSystemUserDialog.lastNameInput, 'test_lastName');
			editSystemUserDialog.setText(editSystemUserDialog.companyInput, 'test_company');

			editSystemUserDialog.clickRoleCheckbox();

			// apply changes
			editSystemUserDialog.apply();
			expect(systemUsersPage.getSystemUsers().count()).toBe(originalNumOfUsers + 1);

			// verify user properties:
			var newUser = systemUsersPage.getSystemUserByUsername('test_user_' + originalNumOfUsers);
			expect(newUser.element(by.binding('getRoleName(systemUser)')).getText()).toBe('Superuser');
			expect(newUser.element(by.binding('systemUser.userName')).getText()).toBe('test_user_' + originalNumOfUsers);

			// delete super user
			systemUsersPage.deleteSystemUser(newUser);

		});
	});


	it('should allow to update a system user', function () {
		var editSystemUserDialog = new EditSystemUserDialog();

		systemUsersPage.getEditButton(0).click();
		browser.sleep(500)

		// we expect that a editSystemUserDialog has popped up:
		expect(editSystemUserDialog.header.getText()).toBe('Edit SystemUser')
		expect(editSystemUserDialog.nameInput.isPresent()).toBe(true)

		// ensure that the apply button is enabled by default:
		expect(editSystemUserDialog.applyButton.getAttribute('disabled')).toBe(null)

		editSystemUserDialog.nameInput.getAttribute('value').then(function (userName) {

			editSystemUserDialog.setText(editSystemUserDialog.eMailInput, 'modified@mail.de');
			editSystemUserDialog.apply();

			// verify user properties:
			var newUser = systemUsersPage.getSystemUserByUsername(userName);
			expect(newUser.element(by.binding('systemUser.email')).getText()).toBe('modified@mail.de');
		})


	});
});