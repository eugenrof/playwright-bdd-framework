import { Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';

When('I send a GET request to {string}', async function (this: CustomWorld, url: string) {
  this.lastResponse = await this.api.get(url);
});

When(
  'I send a POST request to {string} with JSON body:',
  async function (this: CustomWorld, url: string, body: string) {
    this.lastResponse = await this.api.post(url, { data: JSON.parse(body) });
  },
);

Then('the response status should be {int}', async function (this: CustomWorld, status: number) {
  expect(this.lastResponse, 'No request was sent').toBeDefined();
  expect(this.lastResponse!.status()).toBe(status);
});

// Matches both numbers (equal 1) and strings (equal "text") via the {} wildcard.
Then(
  'the response JSON field {string} should equal {}',
  async function (this: CustomWorld, field: string, expected: string) {
    const json = await this.lastResponse!.json();
    expect(json[field]).toEqual(JSON.parse(expected));
  },
);

Then(
  'the response JSON should contain the fields {string}',
  async function (this: CustomWorld, fields: string) {
    const json = await this.lastResponse!.json();
    for (const field of fields.split(',').map((f) => f.trim())) {
      expect(json, `Missing field "${field}"`).toHaveProperty(field);
    }
  },
);

Then(
  'the response JSON should be a list of {int} items',
  async function (this: CustomWorld, count: number) {
    const json = await this.lastResponse!.json();
    expect(Array.isArray(json)).toBe(true);
    expect(json).toHaveLength(count);
  },
);
