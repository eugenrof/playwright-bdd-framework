import { IWorldOptions, World, setWorldConstructor } from '@cucumber/cucumber';
import { APIRequestContext, APIResponse, BrowserContext, Page } from '@playwright/test';

/**
 * The World is created fresh for every scenario, so state stored here is
 * isolated between scenarios. Steps access it through `this`.
 */
export class CustomWorld extends World {
  context!: BrowserContext;
  page!: Page;
  api!: APIRequestContext;

  /** Last API response, shared between API steps in a scenario. */
  lastResponse?: APIResponse;

  /** Free-form scratch space for sharing data between steps. */
  data: Record<string, unknown> = {};

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(CustomWorld);
