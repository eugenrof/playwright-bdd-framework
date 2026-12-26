import { DataTable, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CustomWorld } from '../support/world';

When('I add {string} to the cart', async function (this: CustomWorld, product: string) {
  await new InventoryPage(this.page).addToCart(product);
});

// Also usable as a Given thanks to Cucumber's keyword-agnostic matching:
// "Given I add ..." reuses the step above.

When(
  'I add the following products to the cart:',
  async function (this: CustomWorld, table: DataTable) {
    const inventory = new InventoryPage(this.page);
    for (const row of table.hashes()) {
      await inventory.addToCart(row.product);
    }
  },
);

When('I remove {string} from the cart', async function (this: CustomWorld, product: string) {
  await new InventoryPage(this.page).removeFromCart(product);
});

When('I open the cart', async function (this: CustomWorld) {
  await new InventoryPage(this.page).openCart();
  await expect(new CartPage(this.page).title).toHaveText('Your Cart');
});

Then('the cart badge should show {int}', async function (this: CustomWorld, count: number) {
  await expect(new InventoryPage(this.page).cartBadge).toHaveText(String(count));
});

Then('the cart badge should not be displayed', async function (this: CustomWorld) {
  await expect(new InventoryPage(this.page).cartBadge).toHaveCount(0);
});

Then('the cart should contain:', async function (this: CustomWorld, table: DataTable) {
  const expected = table.raw().flat();
  expect(await new CartPage(this.page).productNames()).toEqual(expected);
});

When('I sort products by {string}', async function (this: CustomWorld, option: string) {
  await new InventoryPage(this.page).sortBy(option);
});

Then(
  'the products should be sorted by {string}',
  async function (this: CustomWorld, option: string) {
    const inventory = new InventoryPage(this.page);
    switch (option) {
      case 'Name (A to Z)': {
        const names = await inventory.productNames();
        expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
        break;
      }
      case 'Name (Z to A)': {
        const names = await inventory.productNames();
        expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
        break;
      }
      case 'Price (low to high)': {
        const prices = await inventory.productPrices();
        expect(prices).toEqual([...prices].sort((a, b) => a - b));
        break;
      }
      case 'Price (high to low)': {
        const prices = await inventory.productPrices();
        expect(prices).toEqual([...prices].sort((a, b) => b - a));
        break;
      }
      default:
        throw new Error(`Unknown sort option: ${option}`);
    }
  },
);
