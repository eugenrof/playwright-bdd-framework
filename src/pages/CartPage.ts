import { Locator, Page } from '@playwright/test';

export class CartPage {
  readonly title: Locator;
  private readonly itemNames: Locator;

  constructor(private readonly page: Page) {
    this.title = page.locator('[data-test="title"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
  }

  async productNames(): Promise<string[]> {
    return this.itemNames.allInnerTexts();
  }
}
