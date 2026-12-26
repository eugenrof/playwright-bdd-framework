# Playwright + TypeScript BDD Framework

A test automation framework where tests are written in **Gherkin** (`.feature` files) and executed by **Cucumber.js**, driving browsers and APIs with **Playwright** and **TypeScript**.

## Features

- Gherkin scenarios (`Feature`, `Background`, `Scenario Outline` + `Examples`, data tables, doc strings, tags)
- Page Object Model for UI tests
- UI and API tests in the same framework (`@ui` / `@api` tags)
- Chromium, Firefox and WebKit support, headless or headed
- Isolated browser context per scenario, a fresh `World` per scenario
- Screenshot attached to the report and a Playwright trace saved for each failed scenario
- HTML, JSON and JUnit reports; parallel execution and retries
- Config through `.env` or environment variables

The example tests run against public demo sites:
[saucedemo.com](https://www.saucedemo.com), [Playwright TodoMVC](https://demo.playwright.dev/todomvc) and [JSONPlaceholder](https://jsonplaceholder.typicode.com).

## Project structure

```
.
├── cucumber.js                 # Cucumber config and profiles (default, ci)
├── package.json
├── tsconfig.json
├── .env.example                # Copy to .env
└── src
    ├── features                # Gherkin files (the tests)
    │   ├── login.feature
    │   ├── shopping.feature
    │   ├── todo.feature
    │   └── api.feature
    ├── steps                   # Step definitions: Gherkin text to code
    │   ├── login.steps.ts
    │   ├── shopping.steps.ts
    │   ├── todo.steps.ts
    │   └── api.steps.ts
    ├── pages                   # Page objects (locators and UI actions)
    │   ├── LoginPage.ts
    │   ├── InventoryPage.ts
    │   ├── CartPage.ts
    │   └── TodoPage.ts
    └── support
        ├── config.ts           # Reads env vars / .env
        ├── world.ts            # Per-scenario state (page, api, ...)
        └── hooks.ts            # Browser lifecycle, screenshots, traces
```

## Prerequisites

- **Node.js 18 or newer** (`node -v`)
- npm (bundled with Node)

## Installation

```bash
# 1. Unpack and enter the project
unzip playwright-bdd-framework.zip
cd pw-bdd-framework

# 2. Install dependencies
npm install

# 3. Download the Playwright browsers
npm run install:browsers
#   (or just one:  npx playwright install --with-deps chromium)

# 4. Create your local config (optional, defaults work out of the box)
cp .env.example .env
```

## Running the tests

| Command | What it does |
|---|---|
| `npm test` | Run all scenarios (headless Chromium) |
| `npm run test:smoke` | Only scenarios tagged `@smoke` |
| `npm run test:ui` | Only UI scenarios (`@ui`) |
| `npm run test:api` | Only API scenarios (`@api`) |
| `npm run test:headed` | Run with a visible browser |
| `npm run test:parallel` | Run with 4 parallel workers |
| `npm run test:firefox` / `test:webkit` / `test:chromium` | Pick a browser |
| `npm run test:dry` | Validate Gherkin and step matching without running |
| `npm run typecheck` | TypeScript type check |

Useful Cucumber options (pass after `--`):

```bash
# One feature file
npx cucumber-js src/features/login.feature

# One scenario by line number
npx cucumber-js src/features/login.feature:12

# One scenario by name
npx cucumber-js --name "Successful login"

# Tag expressions
npx cucumber-js --tags "@smoke and not @api"
npx cucumber-js --tags "@ui or @api"

# CI profile (parallel, retry once, JUnit output)
npx cucumber-js --profile ci
```

Environment variables can be set inline:

```bash
BROWSER=firefox HEADLESS=false npx cucumber-js            # macOS / Linux
$env:BROWSER="firefox"; $env:HEADLESS="false"; npx cucumber-js   # PowerShell
```

## Configuration

All settings live in `.env` (see `.env.example`).

| Variable | Default | Description |
|---|---|---|
| `BROWSER` | `chromium` | `chromium`, `firefox` or `webkit` |
| `HEADLESS` | `true` | `false` shows the browser |
| `SLOW_MO` | `0` | Delay (ms) between Playwright actions |
| `TIMEOUT` | `30000` | Action/assertion timeout (ms) |
| `TRACE_ON_FAILURE` | `true` | Save a Playwright trace for failed scenarios |
| `SAUCEDEMO_URL`, `TODOMVC_URL`, `API_BASE_URL` | public demo sites | Systems under test |
| `STANDARD_USER`, `LOCKED_USER`, `USER_PASSWORD` | demo credentials | Test users |

## Reports and debugging

After a run:

- **HTML report:** `reports/cucumber-report.html`
- **JSON report:** `reports/cucumber-report.json`
- **JUnit XML** (`ci` profile): `reports/junit.xml`
- **Failure traces:** `test-results/traces/<scenario>.zip`. Open one with:

  ```bash
  npx playwright show-trace test-results/traces/<scenario>.zip
  ```

Failed scenarios also have a full-page screenshot embedded in the HTML report.

To debug interactively, run headed with slow motion:

```bash
HEADLESS=false SLOW_MO=500 npx cucumber-js --name "Add a single product"
```

## Writing a new test

1. **Write the scenario** in `src/features/`:

   ```gherkin
   @ui
   Feature: Logout

     @smoke
     Scenario: User logs out
       Given I am logged in as the standard user
       When I log out
       Then I should be on the login page
   ```

2. **Generate missing steps**: run `npx cucumber-js --dry-run` or a normal run. Cucumber prints snippets for undefined steps.
3. **Implement the steps** in `src/steps/`, delegating UI work to a page object:

   ```ts
   When('I log out', async function (this: CustomWorld) {
     await new InventoryPage(this.page).logout();
   });
   ```

4. **Add locators and actions** to a class in `src/pages/`.

### Conventions

- Tag every feature with `@ui` or `@api`. Hooks use these tags to decide whether to start a browser or an API client.
- Use `@smoke` for the fast critical-path subset.
- Steps are shared across all feature files, so reuse existing phrasing where possible.
- Keep assertions in step definitions and locators in page objects.
- Use `this` (the `CustomWorld`) to share state between steps in one scenario. Never use module-level variables for that.

## Troubleshooting

- **`browserType.launch: Executable doesn't exist`**: run `npm run install:browsers`.
- **Undefined or ambiguous steps**: run `npx cucumber-js --dry-run` to find them.
- **Timeouts on the demo sites**: raise `TIMEOUT` in `.env`. The public sites can be slow.
- **Linux CI missing system libraries**: use `npx playwright install --with-deps`.
