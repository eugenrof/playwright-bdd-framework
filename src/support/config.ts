import * as dotenv from 'dotenv';

dotenv.config();

export type BrowserName = 'chromium' | 'firefox' | 'webkit';

const bool = (value: string | undefined, fallback: boolean): boolean =>
  value === undefined || value === '' ? fallback : value.toLowerCase() === 'true';

const browserName = (process.env.BROWSER ?? 'chromium').toLowerCase();
if (!['chromium', 'firefox', 'webkit'].includes(browserName)) {
  throw new Error(`Unsupported BROWSER "${browserName}". Use chromium, firefox or webkit.`);
}

export const config = {
  browser: browserName as BrowserName,
  headless: bool(process.env.HEADLESS, true),
  slowMo: Number(process.env.SLOW_MO ?? 0),
  timeout: Number(process.env.TIMEOUT ?? 30_000),
  traceOnFailure: bool(process.env.TRACE_ON_FAILURE, true),

  urls: {
    saucedemo: process.env.SAUCEDEMO_URL ?? 'https://www.saucedemo.com',
    todomvc: process.env.TODOMVC_URL ?? 'https://demo.playwright.dev/todomvc',
    api: process.env.API_BASE_URL ?? 'https://jsonplaceholder.typicode.com',
  },

  users: {
    standard: process.env.STANDARD_USER ?? 'standard_user',
    locked: process.env.LOCKED_USER ?? 'locked_out_user',
    password: process.env.USER_PASSWORD ?? 'secret_sauce',
  },
};
