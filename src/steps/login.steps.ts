import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { config } from '../support/config';
import { CustomWorld } from '../support/world';

Given('I am on the Swag Labs login page', async function (this: CustomWorld) {
  await new LoginPage(this.page).open();
});

// Shared by other features (e.g. shopping.feature Background)
Given('I am logged in as the standard user', async function (this: CustomWorld) {
  const login = new LoginPage(this.page);
  await login.open();
  await login.login(config.users.standard, config.users.password);
  await expect(new InventoryPage(this.page).title).toHaveText('Products');
});

When(
  'I log in as {string} with the default password',
  async function (this: CustomWorld, username: string) {
    await new LoginPage(this.page).login(username, config.users.password);
  },
);

When(
  'I log in with username {string} and password {string}',
  async function (this: CustomWorld, username: string, password: string) {
    await new LoginPage(this.page).login(username, password);
  },
);

Then('I should see the {string} page', async function (this: CustomWorld, title: string) {
  await expect(new InventoryPage(this.page).title).toHaveText(title);
});

Then(
  'I should see the login error {string}',
  async function (this: CustomWorld, message: string) {
    await expect(new LoginPage(this.page).errorMessage).toContainText(message);
  },
);
