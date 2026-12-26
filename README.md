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
- Documented BDD workflow: see [What is BDD and how does it work here?](#what-is-bdd-and-how-does-it-work-here)

The example tests run against public demo sites:
[saucedemo.com](https://www.saucedemo.com), [Playwright TodoMVC](https://demo.playwright.dev/todomvc) and [JSONPlaceholder](https://jsonplaceholder.typicode.com).

## What is BDD and how does it work here?

**Behaviour-Driven Development (BDD)** describes application behaviour in plain, structured English that business people, testers and developers can all read. The same text is the specification, the documentation and the automated test.

### Gherkin in 60 seconds

Scenarios are written in **Gherkin**, in `.feature` files:

| Keyword | Meaning |
|---|---|
| `Feature` | The capability under test, with a short description |
| `Background` | Steps run before every scenario in the file |
| `Scenario` | One concrete example of behaviour |
| `Given` / `When` / `Then` | Context, action, expected outcome (`And` / `But` continue the previous keyword) |
| `Scenario Outline` + `Examples` | One scenario run once per row of a data table |
| Data table / doc string | Structured input passed to a single step |
| `@tags` | Labels used to select scenarios (`@smoke`, `@ui`, `@api`) |

```gherkin
@smoke
Scenario: Successful login with valid credentials
  When I log in as "standard_user" with the default password
  Then I should see the "Products" page
```

### The tools in the stack

| Piece | Role | Installed by |
|---|---|---|
| **Gherkin** (`.feature` files) | The human-readable scenarios (a format, not a tool) | You write them in `src/features/` |
| **Cucumber.js** (`@cucumber/cucumber`) | The runner: parses Gherkin, matches each step to code, runs it, builds reports | `npm install` |
| **Playwright** (`@playwright/test`) | Controls the browser and makes API calls; provides `expect` | `npm install` |
| **Browser binaries** | The actual Chromium, Firefox and WebKit | `npx playwright install` (separate download) |
| **TypeScript** + **ts-node** | Typed code, compiled on the fly (no build step) | `npm install` |
| **dotenv** | Loads `.env` into environment variables | `npm install` |

Note that `npm install` does not download browsers. That is a separate step, and each Playwright version needs its own browser build.

### How a run flows

```
npm test
  -> cucumber-js reads cucumber.js (config)
       - registers ts-node so .ts files can be loaded
       - loads src/support/*.ts and src/steps/*.ts
       - finds src/features/*.feature
  -> for each scenario:
       Before hook  -> new browser context + page          (support/hooks.ts)
       each step    -> Gherkin text matched to a step definition   (steps/*.ts)
                       -> step calls a page object          (pages/*.ts)
                       -> page object calls Playwright
       After hook   -> screenshot/trace on failure, close context
  -> formatters write reports/*.html and *.json
```

### How the pieces connect

- **Step definitions** (`src/steps`) bind Gherkin sentences to code using Cucumber Expressions such as `{string}` and `{int}`:

  ```ts
  When('I log in as {string} with the default password', async function (username: string) { ... });
  ```

  A sentence with no matching definition is reported as *undefined*. One that matches several is *ambiguous*. Run `npm run test:dry` to find both without launching a browser. Steps are shared by all feature files, and the keyword (`Given`/`When`/`Then`) is not part of the match.
- **World** (`src/support/world.ts`) is an object created fresh for every scenario and exposed as `this` inside steps (`this.page`, `this.api`). This is how steps share state within a scenario without leaking into the next one. Steps therefore use `function () {}` and not arrow functions, which have no `this`.
- **Hooks** (`src/support/hooks.ts`) manage the lifecycle: `BeforeAll` launches the browser once, `Before` creates an isolated context per scenario, `After` captures evidence and cleans up. Tags select hooks: `@api` scenarios skip the browser entirely.
- **Page objects** (`src/pages`) hold locators and UI actions, so steps stay short and a UI change is fixed in one place.

### Configuration files

| File | Purpose |
|---|---|
| `cucumber.js` | Where features live (`paths`), which code to load (`require`), how to load TypeScript (`requireModule: ['ts-node/register']`), and which reports to write (`format`). Also defines the `default` and `ci` profiles. |
| `tsconfig.json` | TypeScript rules. Uses `CommonJS` modules because Cucumber loads files with `require`. |
| `package.json` | Dependencies and the `npm run ...` shortcuts, which are named `cucumber-js` commands with flags or env vars. |
| `.env` / `src/support/config.ts` | Runtime settings (browser, headless, URLs, credentials), read once and imported as `config`. |

### Setting up the same stack from scratch

```bash
npm init -y
npm i -D @cucumber/cucumber @playwright/test typescript ts-node @types/node dotenv
npx playwright install chromium
npx tsc --init        # set "module": "CommonJS", "strict": true
# create cucumber.js with requireModule: ['ts-node/register']
# create src/features, src/steps, src/support (world.ts + hooks.ts)
```

### Alternative: `playwright-bdd`

The `playwright-bdd` package converts `.feature` files into Playwright spec files and runs them with Playwright's own runner (`npx playwright test`). That gives you Playwright's fixtures, reporter, trace viewer and sharding, at the cost of Cucumber's own formatters and tag tooling. This project uses Cucumber.js, the standard BDD runner, which executes the Gherkin directly.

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

## Publishing to GitHub

### 1. Create an empty repository

On GitHub click **New repository**, choose a name (for example `playwright-bdd-framework`) and leave it empty. Do not add a README, `.gitignore` or license, because the project already has them.

### 2. Push the project

From the project folder (the one containing `package.json`):

```bash
git init
git add .
git commit -m "Initial commit: Playwright + TypeScript BDD framework"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Use the SSH URL (`git@github.com:<your-username>/<your-repo>.git`) if you have SSH keys set up. With HTTPS, GitHub asks for a username and a **personal access token** as the password, not your account password. Create one under *Settings > Developer settings > Personal access tokens*.

Or with the [GitHub CLI](https://cli.github.com/), in one step:

```bash
git init && git add . && git commit -m "Initial commit"
gh repo create <your-repo> --private --source=. --push
```

The `.gitignore` already excludes `node_modules/`, `reports/`, `test-results/` and `.env`, so only source files are uploaded. Never commit a `.env` that holds real credentials.

### 3. (Optional) Run the tests on every push with GitHub Actions

Create `.github/workflows/tests.yml`:

```yaml
name: BDD Tests

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci || npm install
      - run: npx playwright install --with-deps chromium
      - run: npx cucumber-js --profile ci
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: test-reports
          path: |
            reports/
            test-results/
```

Commit and push it. The results appear under the repository's **Actions** tab, and the HTML report and traces can be downloaded from the run's artifacts. For a reproducible install, run `npm install` once locally and commit the generated `package-lock.json`.

## Troubleshooting

- **`browserType.launch: Executable doesn't exist`**: run `npm run install:browsers`.
- **Undefined or ambiguous steps**: run `npx cucumber-js --dry-run` to find them.
- **Timeouts on the demo sites**: raise `TIMEOUT` in `.env`. The public sites can be slow.
- **Linux CI missing system libraries**: use `npx playwright install --with-deps`.
