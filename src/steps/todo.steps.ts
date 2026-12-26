import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { TodoPage } from '../pages/TodoPage';
import { CustomWorld } from '../support/world';

Given('I open the todo application', async function (this: CustomWorld) {
  await new TodoPage(this.page).open();
});

Given('I have added the todo {string}', async function (this: CustomWorld, text: string) {
  await new TodoPage(this.page).add(text);
});

When('I add the todo {string}', async function (this: CustomWorld, text: string) {
  await new TodoPage(this.page).add(text);
});

When('I complete the todo {string}', async function (this: CustomWorld, text: string) {
  await new TodoPage(this.page).complete(text);
});

When('I delete the todo {string}', async function (this: CustomWorld, text: string) {
  await new TodoPage(this.page).delete(text);
});

When('I filter the list by {string}', async function (this: CustomWorld, filter: string) {
  await new TodoPage(this.page).filter(filter as 'All' | 'Active' | 'Completed');
});

Then(
  'my todo list should contain {string} and {string}',
  async function (this: CustomWorld, first: string, second: string) {
    await expect(new TodoPage(this.page).titles).toHaveText([first, second]);
  },
);

Then(
  'my todo list should contain only {string}',
  async function (this: CustomWorld, text: string) {
    await expect(new TodoPage(this.page).titles).toHaveText([text]);
  },
);

Then('my todo list should be empty', async function (this: CustomWorld) {
  await expect(new TodoPage(this.page).titles).toHaveCount(0);
});

Then(
  'the todo {string} should be marked as completed',
  async function (this: CustomWorld, text: string) {
    await expect(new TodoPage(this.page).item(text)).toHaveClass(/completed/);
  },
);

Then('the todo counter should say {string}', async function (this: CustomWorld, text: string) {
  await expect(new TodoPage(this.page).counter).toContainText(text);
});
