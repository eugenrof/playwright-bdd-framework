import {
  After,
  AfterAll,
  Before,
  BeforeAll,
  ITestCaseHookParameter,
  Status,
  setDefaultTimeout,
} from '@cucumber/cucumber';
import { Browser, chromium, firefox, request, webkit } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { config } from './config';
import { CustomWorld } from './world';

setDefaultTimeout(config.timeout * 2);

let browser: Browser;

const launchers = { chromium, firefox, webkit };
const safeName = (s: string) => s.replace(/[^a-z0-9]+/gi, '_').slice(0, 80);

// One browser per worker process; one isolated context per scenario.
BeforeAll(async function () {
  browser = await launchers[config.browser].launch({
    headless: config.headless,
    slowMo: config.slowMo,
  });
});

AfterAll(async function () {
  await browser?.close();
});

// --- UI scenarios (everything that is not tagged @api) -----------------------
Before({ tags: 'not @api' }, async function (this: CustomWorld) {
  this.context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
  });
  this.context.setDefaultTimeout(config.timeout);
  if (config.traceOnFailure) {
    await this.context.tracing.start({ screenshots: true, snapshots: true });
  }
  this.page = await this.context.newPage();
});

// --- API scenarios -----------------------------------------------------------
Before({ tags: '@api' }, async function (this: CustomWorld) {
  this.api = await request.newContext({
    baseURL: config.urls.api,
    extraHTTPHeaders: { Accept: 'application/json' },
  });
});

After(async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  const failed = scenario.result?.status === Status.FAILED;

  if (this.page) {
    if (failed) {
      const screenshot = await this.page.screenshot({ fullPage: true });
      this.attach(screenshot, 'image/png');
    }
    if (config.traceOnFailure) {
      if (failed) {
        const dir = path.resolve('test-results', 'traces');
        fs.mkdirSync(dir, { recursive: true });
        await this.context.tracing.stop({
          path: path.join(dir, `${safeName(scenario.pickle.name)}.zip`),
        });
      } else {
        await this.context.tracing.stop();
      }
    }
    await this.page.close();
    await this.context.close();
  }

  if (this.api) {
    await this.api.dispose();
  }
});
