# AI revision log

What changed, in the order it happened, so a later change can be unpicked. The current configuration is the Cursor rules and `changes/done/test-framework.md`. `changes/todo/` is open work. `changes/done/` is finished work. `changes/done/test-framework-refactor-plan.md` is frozen. It still says this log lives at the repo root. That path is historical.

Append the next numbered section when a decision moves or the suite's behaviour changes. Leave older sections as they were. Each section names `git config --global user.name`, the UTC time from `date -u`, and the commit it was made on top of (`git rev-parse --short=12 HEAD`). Then say what changed, concretely enough to unpick, and which rule or note it covers.

Sections 1 to 45 were made on top of `56b46ea6e095` and recorded together in `cd12b0e` at 2026-11-02 14:45 UTC. That commit is the only clock they have. Sections 46 to 62 were made on top of `cd12b0e9dd4b` on 2026-11-03, before each entry kept its own clock.

## 1. Revision log

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Created `ai-revision-log.md` so later changes are appended here instead of edited into the spec.

## 2. Cursor rules

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Added `.cursor/rules/test-framework.mdc`, `proxy-sessions-report.mdc`, `config-and-paths.mdc`, and `local-npm.mdc`.

## 3. Notes

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Removed the scaffold comments from the WebdriverIO configs. Proxy, session timeout, the `FAILED` file, and why dev and test differ moved into the Cursor rules.

## 4. Setup folder

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Added `test/setup/` and pointed the driver configs at it. `test-config.js` loaded the support JSON and exposed env vars as getters. Secrets stayed in the environment. `local` is the Compose host for every driver.

`ApiFactory` read `PROXY_MODE`. `cdp` proxied Cognito and GOV.UK Pay. `zap` also proxied the other service clients. The ZAP client was not sent back through the proxy. `xapikey` still rewrote the two backend URLs.

Hooks were shared. Each driver kept its own capabilities, host, and services. `MAX_INSTANCES` defaulted to 1. `onPrepare` filled the test-environment user pools, and on BrowserStack the combined `availableUsers` pool, and opened a ZAP session when the mode was `zap`. `onComplete` wrote `FAILED` for the sidecar and BrowserStack, and built the accessibility index for the sidecar. Local Chrome and the grid opened the Allure report.

Unset `PROXY_MODE` means `cdp` when `HTTP_PROXY` is set, and `off` when it is not. Any other set value throws. Local Chrome and the grid expire stub users with `defraIdStubAPI.expireUser`. A zap-mode run writes `zap-report/` from `onComplete`.

Covers: `.cursor/rules/config-and-paths.mdc`, `.cursor/rules/proxy-sessions-report.mdc`.

## 5. Scripts

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`npm test` / `PROFILE` stayed. `test:browserstack` stopped sourcing `env.sh` and stopped forcing `@smoke`. `test:browserstack:local` sourced `env.sh`. `test:browserstack:regression` stopped forcing `not @smoke`. Removed `test:zap`, `test:github`, and `test:github:browserstack`. Admin-tool specs could run on the sidecar, local Chrome, the grid, and BrowserStack. `BROWSERSTACK_DESKTOP_ONLY` stayed on the BrowserStack admin-tool scripts. `@compatibility` selected the multi-browser BrowserStack list.

`compose.yml` starts ZAP on port 8080. The journey-test workflow sets `HTTP_PROXY`, `PROXY_MODE=zap`, and `ZAP_API_KEY`. That workflow's template action checks out its own repository, so it cannot run this suite's gate as a second step. The gate stayed `AnalyseZapReport.feature` with `PROXY_MODE=off`.

## 6. Env files

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`env.sh.template` unsets each variable it owns, drops the `httpsAuth` export, and adds `BASIC_AUTH_USERNAME` and `BASIC_AUTH_PASSWORD`. Removed the unused `USER_BASIC_AUTH_TEST1` export from this checkout's `env.sh`. No other line in that file changed.

## 7. Module paths

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`jsconfig.json` is `es2024` / `nodenext` with `~/*` and `page-objects/*`. Removed the `components` alias from `package.json`. Five page objects import `browser` from `@wdio/globals`.

## 8. Defra ID tags

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Scenarios carry `@defra-id-stub` and/or `@defra-id-real` from the `@env_*` tags they already had. Scenario text is unchanged. `defra-id.js` follows a single one of those tags. The compatibility feature is also tagged `@compatibility`, and the user-pool branch follows that tag instead of `@browserstack`.

A scenario tagged with both login tags follows `CUCUMBER_EXTRA_TAGS` when that chooses one. When the run does not choose, dev, local, and perf-test stay on the stub. Section 42 removes that environment fallback.

## 9. Ext-test relogin

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`loginToPortalViaStub` calls `loginThroughBasicAuthIfPresented` after it opens the home page.

## 10. Clean browser

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`beforeScenario` skips `reloadSession()` on the first scenario of a worker. Later scenarios reload. A relogin inside a scenario still reloads.

## 11. Screenshots

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`afterStep` and `afterScenario` take a screenshot only when the step or scenario failed. The `FAILED` file and `entrypoint.sh` are unchanged.

## 12. Editor path for `page-objects/page`

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`jsconfig.json` maps `page-objects/*` to `./test/page-objects/*.js`. `baseUrl` did not make `nodenext` resolve the extensionless import. The `package.json` alias stays extensionless for the test runner.

## 13. Editor globals, no TypeScript source

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

The suite stays JavaScript with JSDoc. No `.ts` or `.d.ts` files. `jsconfig.json` `types` includes `node` and `@wdio/globals/types`, so `$`, `$$`, `browser`, and `expect` typecheck without an import. Do not install `@types/jquery`.

## 14. JSDoc links, not copied shapes

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`test/types/globals.js` names `CucumberWorld` and is an ES module so another file can `import()` it. A field links to a type that already exists. It is not copied into a new `@typedef {Object}`. `@returns` sits on the getter that owns the value. The rule is `.cursor/rules/jsdoc-types.mdc`.

## 15. World env bag removed

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Removed `cucumberWorld.env = process.env`. Steps that read `this.env` call the matching `TestConfig` getter. `ApiFactory.create` no longer takes an env argument. Support JSON stays on `this.testConfig`.

## 16. Step `this` is `CucumberWorld`

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Added `test/step-definitions/cucumber.js`, re-exporting `Given`, `When`, and `Then` with `this` typed as `CucumberWorld`, including the `{ timeout }` form. Step files imported that wrapper. The world `testConfig` at this point was the support JSON, and the imported singleton still owned the env getters. Section 17 removes the wrapper.

## 17. Cucumber `World`, not a custom step function

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Removed `test/step-definitions/cucumber.js`. Steps import `Given`, `When`, and `Then` from `@wdio/cucumber-framework` again. `navigation.js` and `page-components.js` import them from `@cucumber/cucumber`.

Added `test/support/world.js`: `CustomWorld extends World`, registered with `setWorldConstructor`. The driver configs loaded it before the step definitions. `test/types/globals.js` was removed so the class was the only world type. Step callbacks used `@this`. Section 18 removes this world.

## 18. Custom world removed

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Removed `test/support/world.js`, `setWorldConstructor`, and the `@this` tags on step functions. `test/types/globals.js` is the scenario type again. Hooks annotate the world parameter as `CucumberWorld`.

## 19. `CucumberWorld` is Cucumber's `World`

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`CucumberWorld` is `import('@cucumber/cucumber').World` intersected with `ScenarioFields`. The index signature on `World` does not wipe `apis` or `testConfig`. Step callbacks use `@this {import('../types/globals.js').CucumberWorld}`. `Given`, `When`, and `Then` stay the framework functions.

## 20. World `testConfig` is the class

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`CucumberWorld.testConfig` is the `TestConfig` instance. Support-file values are getters on that class. `loadSupport()` reads the environment file. `ADMIN_UI_BASE_URL` still replaces `adminUiBaseUrl` when set. The `SupportConfig` typedef is gone. Section 21 splits the support file back off the class.

## 21. `TestConfig` is env vars only

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Support-file values are not getters on `TestConfig`. `loadSupportConfig()` returns `SupportConfig`, and `beforeScenario` stores that on the world. `ADMIN_UI_BASE_URL` still replaces `adminUiBaseUrl` on that object when set. The class reads `process.env` only.

## 22. Scenario values live on `TestMemory`

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Added `test/setup/test-memory.js` for the values passed between steps. `test/types/globals.js` names `TestMemory` and `TestConfig` at the same level. `CucumberWorld` is Cucumber's `World` intersected with both. Steps still read and write `this`. There is no `setWorldConstructor`. This replaces the `ScenarioFields` list in `globals.js`.

## 23. No `SupportConfig`

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Removed the empty `@typedef {Object} TestConfig`, so the import is the class. `beforeScenario` sets `this.testConfig` to the `TestConfig` instance and `this.support` to the loaded support file.

## 24. Support file loads in the `TestConfig` constructor

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`new TestConfig(prefix)` reads `test/support/<prefix>.config.json` into a private field. Support values are getters. A missing key is logged and thrown, which fails the test. `frontendBaseUrl` and `browserProxyHost` are methods. A shared instance at the bottom of the module uses `<ENVIRONMENT>` or `<ENVIRONMENT>.zap` when `PROXY_MODE` is `zap`. This replaces the untyped `this.support` object. Section 31 removes the shared instance.

## 25. Readability over efficiency

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Added `.cursor/rules/qa-pack.mdc`. This repository is a QA pack. Prefer a clear name and a straight sequence. Do not add a cache, a pool, or a compressed helper whose only purpose is to save work at runtime.

## 26. `adminUiBaseUrl` comes from the support file

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`ADMIN_UI_BASE_URL` no longer replaces `adminUiBaseUrl`. The getter reads the support JSON.

## 27. Frontend URL comes from the support file

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`frontendBaseUrl` is a support-file value, one per environment. The class no longer builds it from `ENVIRONMENT`. Section 33 removes this value.

## 28. Proxy follows the API UAT pack

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`HTTP_PROXY` is the one URL. `off` ignores it. `cdp` and `zap` send the browser through it. Proxied API calls trust the proxy certificate. BrowserStack Local reads the host and port from that URL. This replaces `browserProxyHost`, which only returned the host. Section 29 splits BrowserStack out of "the browser".

## 29. Which traffic uses `HTTP_PROXY`

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`zap` sends the sidecar, local Chrome, the grid, and the service API clients through ZAP. The ZAP REST client does not go back through the proxy. `cdp` sends Cognito, GOV.UK Pay, and those same browsers through the platform proxy, and leaves in-platform service calls direct. BrowserStack's remote browser is not given the proxy. The runner uses `HTTP_PROXY` to reach BrowserStack.

## 30. Test user lists stay in `test.config.json`

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Secrets stay out of the support JSON. The Gov.UK and Government Gateway lists are support values, and `onPrepare` reads them from `test.config.json`. The config rule had said not to copy user pools into the JSON.

## 31. The WebdriverIO config chooses the support file

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`TestConfig` no longer builds an instance when the module loads. Each driver config chooses the prefix: `ENVIRONMENT`, or `<environment>.zap` when `PROXY_MODE` is `zap`. Hooks put that instance on the world. Steps and API clients receive it from there.

## 32. Env vars and the support file are separate classes

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`TestEnv` reads `process.env`. `TestConfig` reads one support file. Each WebdriverIO config uses `testEnv.environment` and `testEnv.proxyMode` to choose the file prefix, then constructs `TestConfig`. Hooks put `this.testEnv` and `this.testConfig` on the world. This splits the env getters off `TestConfig`.

## 33. One frontend URL

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

The browser base URL and the organisation frontend API client both read `wasteOrganisationFrontendBaseUrl`. `frontendBaseUrl` is gone from the class and from the support files.

## 34. The three classes stay side by side

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`TestMemory` no longer holds `testEnv` or `testConfig`. `CucumberWorld` is Cucumber's world intersected with `TestMemory`, `TestEnv`, and `TestConfig`. Hooks copy the env and support getters onto the world, so a step reads `this.environment` and `this.defraIdServiceUrl`. Section 35 removes those copied getters.

## 35. Each class keeps its own property

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

A scenario has `testMemory`, `testEnv`, and `testConfig`. Hooks store the env instance, the support-file instance, and a new `TestMemory`. Steps read `this.testEnv.environment`, `this.testConfig.defraIdServiceUrl`, and `this.testMemory.pageName`. A support getter still runs on the `TestConfig` instance.

## 36. A typed Given, When, and Then

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`test/support/steps.js` exports the framework `Given`, `When`, and `Then` with the JSDoc `this` set to `CucumberWorld`, including `{ timeout }`. No step file imports it yet. This replaces an `@this` comment on each step callback.

## 37. The step functions call the framework

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`Given`, `When`, and `Then` in `test/support/steps.js` call the framework functions with the same arguments. The step parameter's `this` is `CucumberWorld`. The typedef that only retyped the original functions is gone. Section 38 removes these wrapper functions.

## 38. The wrapper was the heavier file

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`test/support/steps.js` again exports the framework `Given`, `When`, and `Then` with the `DefineWorldStep` typedef. The functions that branched and called `baseGiven` are gone. Do not import it until a step file is switched.

## 39. Local Chrome against dev

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Ran `wdio.local.conf.js` against dev, sourcing `env.sh`, spec `CookiesInformation.feature`. `ENVIRONMENT` was `dev`. Proxy unset, so the mode stayed `off`. The `@env_dev` filter kept two scenarios. Both passed on Chrome 156.

`allure-results` and `reports` were owned by `nobody` and were removed so the worker could write them. Removed `test/step-definitions/custom-world-example.js` because it imported the missing `customWorld.js` and stopped the worker. The command still exits 1 after a passing spec: `openAllureReport` needs Java, and this host has none. The scenarios themselves passed.

## 40. How scripts and the zap report

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

The npm scripts name the driver. The caller passes the what with `CUCUMBER_EXTRA_TAGS`, ANDed with `@env_*`. `test:integration` still defaults to `not @smoke` when the variable is unset.

Removed `test:smoke`, `test:debug`, `test:local:debug`, and `test:browserstack:regression`. No scenario is tagged `@debug`. `DEBUG=true` is the inspector and debug log. One feature is `--spec`.

`test:zap` is back as one local Chrome script. It runs `AnalyseZapReport.feature` with `@zap`, which replaces the env tag, and that scenario attaches the saved ZAP files to Allure. Section 5 had removed `test:zap`. Section 41 moves this run back to the sidecar.

## 41. The zap scenario stays on the sidecar

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`test:zap` runs `AnalyseZapReport.feature` with `wdio.conf.js`. It sets `ENVIRONMENT=local` and `CUCUMBER_EXTRA_TAGS='@zap'`, so the filter stays `@env_local and (@zap)`. GitHub CI is that run: Compose Chrome on port 4444, and no `env.sh`. `test:zap:local` sources `env.sh` and calls the same script. Section 42 moves this run to the grid and stops setting `ENVIRONMENT`.

## 42. Driver and suite runners

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`CUCUMBER_EXTRA_TAGS` is the whole Cucumber tag expression. `@env_*` is no longer ANDed in, and those tags are off the feature files. `defraIdServiceUrl` is the stub host or real Defra ID. A stub run pointed at real Defra ID is a config error.

`scenarioUsesDefraIdStub` no longer reads `ENVIRONMENT`. One login tag wins. Both tags follow `CUCUMBER_EXTRA_TAGS`, and the step throws when that does not choose one. This removes the dev, local, and perf-test stub fallback in section 8. Admin and `AnalyseZapReport` have no login tag. Two service-charge outlines still have no scenario login tag. Their example rows keep the tag.

`wdio.conf.js` is the one remote Chrome config for a laptop, CDP, and GitHub. Host is `GRID_HOST`, then `CHROMEDRIVER_URL`, then `127.0.0.1`. Port is `GRID_PORT`, then `CHROMEDRIVER_PORT`, then `4444`. `connectionRetryTimeout` is 120000. It keeps the sidecar Chrome arguments, the detailed spec reporter, and the `FAILED` file. It does not open Allure. `wdio.local.grid.conf.js` is gone. Local Chrome keeps 60000 and still opens Allure.

Each of `test:local`, `test:browserstack`, and `test:grid` has `regression:defra-id-stub`, `regression:defra-id-real`, `smoke`, and `debug`. A script sources `env.sh` only when the file is present. `test:integration` stays `not @smoke` on the grid. `test:zap` is the grid with `@zap` and does not set `ENVIRONMENT`. Removed `test:browserstack:local`, `test:browserstack:local:admin-tool`, `test:local:grid`, `test:local:grid:admin-tool`, and `test:zap:local`.

## 43. env:test sources env.sh

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

The test scripts no longer source `env.sh`. `npm run env:test -- <script>` sources that file, then runs the named script. Extra arguments after another `--` are passed through. CDP and GitHub call the test script directly. Section 45 removes `env:test`.

## 44. Named grid config and suite runners only

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

`wdio.conf.js` is now `wdio.grid.conf.js`. Page objects import that file. Removed the unfiltered `test:local`, `test:grid`, and `test:browserstack` scripts, and `test:integration`. `npm test` is `test:${PROFILE}`. `PROFILE` is the runner after `test:`, for example `grid:smoke`.

Admin is a suite on each driver: `test:local:admin-ui`, `test:grid:admin-ui`, and `test:browserstack:admin-ui`. The BrowserStack one still sets `BROWSERSTACK_DESKTOP_ONLY`. Removed `test:local-admin-ui`, `test:admin-tool`, and `test:browserstack:admin-tool`. The admin UI CI calls `test:grid:admin-ui`.

## 45. PROFILE and source:clean:test:report

Lewis Magri, 2026-11-02 14:45 UTC, on 56b46ea6e095

Removed `env:test`. A laptop sets `PROFILE` and runs `source:clean:test:report`, which sources `env.sh` and then runs `npm test`. CDP and GitHub set `PROFILE` and call `npm test`. A single feature is still `--spec` on the debug script.

## 46. Compatibility is a BrowserStack script

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

`wdio.browserstack.conf.js` no longer reads `@compatibility` from `CUCUMBER_EXTRA_TAGS` to choose browsers. `test:browserstack:compatibility` sets `BROWSERSTACK_COMPATIBILITY` and `CUCUMBER_EXTRA_TAGS='@compatibility'`. That flag selects the multi-browser list. Ext-test stays on one browser. There is no local or grid compatibility script. Outside ext-test, that run takes the login user from `availableUsers`. Section 47 removes the flag.

## 47. Compatibility stays on the extra tags

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

Removed `BROWSERSTACK_COMPATIBILITY`. `test:browserstack:compatibility` sets `CUCUMBER_EXTRA_TAGS` to `@compatibility`. `wdio.browserstack.conf.js` and the generic login step both use `cucumberExtraTags.includes('@compatibility')`.

## 48. WebdriverIO hooks live on the driver config

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

Removed `createHooks` from `test/setup/hooks.js`. `wdio.grid.conf.js`, `wdio.local.conf.js`, and `wdio.browserstack.conf.js` each define `beforeScenario`, `afterStep`, `afterScenario`, `onPrepare`, and `onComplete`. Shared steps live in `test/setup/wdio-shared.js`.

The `ENVIRONMENT === 'test'` pool seed stays in each `onPrepare`. BrowserStack's `availableUsers` seed and return stay in that config. The grid writes `FAILED` and the accessibility index. BrowserStack writes `FAILED`. Local Chrome publishes the ZAP report and opens Allure, and does not write `FAILED`.

## 49. BrowserStack does not run through ZAP

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

`wdio.browserstack.conf.js` throws when `PROXY_MODE` is `zap`. It loads `<environment>.config.json` and does not open or publish a ZAP session. `cdp` still uses `HTTP_PROXY` for the Node client and BrowserStack Local. The grid and local Chrome still open the ZAP session.

## 50. One support-file prefix for the grid and local Chrome

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

`supportFilePrefix` in `test/setup/wdio-shared.js` chooses `<environment>` or `<environment>.zap`. The grid and local Chrome both call it. BrowserStack still loads `<environment>.config.json` itself. Section 51 moves that choice into `TestConfig`.

## 51. TestConfig chooses the support file

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

`TestConfig` takes the environment and `proxyMode`. `zap` loads `test/support/<environment>.zap.config.json`. Any other mode loads `<environment>.config.json`. A missing environment throws. The user-pool seed passes `test` with no proxy mode, so it reads `test.config.json`. `supportFilePrefix` is gone.

## 52. TestConfig reads ENVIRONMENT itself

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

`TestConfig` takes `proxyMode` only and reads `ENVIRONMENT` through `TestEnv`. `zap` still loads `<environment>.zap.config.json`. The user-pool seed passes no proxy mode and only runs when `ENVIRONMENT` is `test`. Section 53 stops the `TestEnv` import.

## 53. TestConfig reads ENVIRONMENT from the process

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

`TestConfig` no longer imports `TestEnv`. The constructor reads `process.env.ENVIRONMENT` and still takes `proxyMode` to choose the `.zap` file.

## 54. TestConfig takes the prefix and the proxy mode

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

The constructor arguments are the support-file prefix and `proxyMode`. `zap` appends `.zap` to that prefix. The three driver configs pass `testEnv.environment` and `testEnv.proxyMode`. The user-pool seed passes `test` and no proxy mode. This stops the constructor reading `ENVIRONMENT` itself.

## 55. TestConfig does not check the prefix

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

The constructor no longer throws when the prefix is missing. It uses the prefix it was given.

## 56. Completed work lives with the log

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

Moved `ai-revision-log.md` from the repo root into `ai-completed-tasks/`. Added `ai-completed-tasks/test-framework.md` for the suite after sections 1 to 55. `test-framework-refactor-plan.md` stays frozen. Section 57 moves these again.

## 57. Todo and done folders

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

The refactor task is done. Moved `test-framework-refactor-plan.md` to `done/`. `done/test-framework.md` stays the account of the suite. Open work moved to `todo/`: the user-pool gap, BrowserStack from GitHub, and the missing CDP screenshot. Removed `ai-completed-tasks/`. This log is back at the repo root. Section 58 moves the three into `changes/`.

## 58. One changes folder

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

`todo/`, `done/`, and `ai-revision-log.md` live in `changes/`.

## 59. The report does not wait for screenshots

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

`changes/todo/cdp-screenshots.md` says the Allure report is generated and published whether or not a screenshot exists. The open work is why a screenshot taken on CDP does not appear in that report. The note also said not to synthesise results for a worker that wrote none. Section 60 removes that sentence.

## 60. The report is always published

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

The Allure report is always generated and published after the run. The open work in `changes/todo/cdp-screenshots.md` stays why a screenshot taken on CDP does not appear in that report.

## 61. CDP screenshots are not an open gap

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

A check of the published report did not show failure screenshots missing. Moved `changes/todo/cdp-screenshots.md` to `changes/done/cdp-screenshots.md`. The Allure report is still always generated and published after the run.

## 62. The screenshot note is deleted

Lewis Magri, 2026-11-03, on cd12b0e9dd4b

Deleted `changes/done/cdp-screenshots.md`. There is no open or finished note for it.

## 63. Each entry names the author, the time, and the base commit

Lewis Magri, 2026-11-03 14:16 UTC, on cd12b0e9dd4b

A topic summary of this log had grouped the decisions and dropped the order, including the files that were added and then removed. Sections 1 to 62 are that sequence again, shortened to the concrete change. From this section on, each entry records `git config --global user.name`, `date -u`, and `git rev-parse --short=12 HEAD`.

Covers: `.cursor/rules/todo-done-log.mdc`.

## 64. BrowserStack is not stopped for ZAP

Lewis Magri, 2026-11-03 14:38 UTC, on cd12b0e9dd4b

Removed the `PROXY_MODE=zap` throw from `wdio.browserstack.conf.js`. BrowserStack passes `testEnv.environment` and `testEnv.proxyMode` to `TestConfig`, the same as the grid and local Chrome, so `zap` loads `<prefix>.zap`. The remote browser is still not given `HTTP_PROXY`. The runner still uses that URL to reach BrowserStack when the mode is not `off`.

Covers: `.cursor/rules/config-and-paths.mdc`, `.cursor/rules/proxy-sessions-report.mdc`. Section 49 added the throw.

## 65. QA tests on the refactor runners

Lewis Magri, 2026-11-13 15:53 UTC, on 4db998faeda9

Rebased `refactor` onto `46bfaff` and re-homed the admin UI and client-sync work. `@wdio/*` stays at 9.33.1. `undici` stays at 7.30.1. The lockfile is `main`'s.

`ADMIN_UI_BASE_URL` and `DWT_CLIENT_SYNC_SERVICE_URL` are `TestEnv` getters. `TestConfig.adminUiBaseUrl` and `TestConfig.wasteMovementClientSyncApiBaseUrl` return those values when set, and the support file otherwise. This reverses the support-file-only decision for those two URLs. `SERVICE_AUTH_PASSWORD` is a `TestEnv` getter. `wasteMovementClientSyncApiBaseUrl` is in every support file. `local.zap.config.json` uses `http://dwt-client-sync:3001`. A missing support key throws again. `buildCucumberTagExpression` is back in `test/utils/cucumber-tag-expression.js`.

Smoke and compatibility are `@defra-id-stub` or `@defra-id-real` on the grid, local Chrome, and BrowserStack. A bare `@smoke` throws on a scenario tagged with both login tags.

BrowserStack smoke, compatibility, and admin-ui use every capability. Ext-test stays on Windows Chrome. The other BrowserStack runners use that first capability. The list is the npm script name, not a check that the extra tags are exactly `@smoke`. `BROWSERSTACK_DESKTOP_ONLY` is removed. BrowserStack admin-ui sets `CUCUMBER_EXTRA_TAGS` to `@browserstack-admin-ui` and specs `test/features/waste-organisation-admin-ui/`. Grid and local admin-ui run that spec without the tag filter. `@env_*` is not on the live admin feature lines.

Clipboard is allowed on the grid Chrome prefs, local Chrome, and BrowserStack Chrome and Edge. When `ADMIN_UI_BASE_URL` is `http:` and not localhost, the grid Chrome args add `--unsafely-treat-insecure-origin-as-secure` for that origin.

`WasteMovementClientSyncAPI` is built in `ApiFactory`. `zap` proxies it with the other service clients. `cdp` leaves it direct. `xapikey` rewrites it to the ephemeral protected host. The `x-api-key` header is `CDP_DEV_API_KEY` when set, otherwise `xapikey`. Software-provider steps read `this.testEnv`, `this.testConfig`, and `this.testMemory`. `create-client-credentials.page.js` imports `wdio.grid.conf.js`.

Covers: `.cursor/rules/test-framework.mdc`, `.cursor/rules/config-and-paths.mdc`, `.cursor/rules/proxy-sessions-report.mdc`, `changes/done/test-framework.md`, `changes/todo/separate-runners.md`.

## 66. The tag filter is the env getter

Lewis Magri, 2026-11-13 15:58 UTC, on 4db998faeda9

Deleted `test/utils/cucumber-tag-expression.js`. `cucumberOptions` uses `testEnv.cucumberExtraTags` directly. That getter trims `CUCUMBER_EXTRA_TAGS`, and an empty value omits `cucumberOpts.tags`, so every scenario runs. Section 65 had put the function back.

Covers: `.cursor/rules/test-framework.mdc`, `changes/done/test-framework.md`.

## 67. Page waits use the runner timeout

Lewis Magri, 2026-11-16 13:38 UTC, on 5b09689dcbd6

Page objects no longer import `config` from `wdio.grid.conf.js` for `waitforTimeout`. Element waits omit an explicit timeout so WebdriverIO uses the active runner's `waitforTimeout`. Frontend `baseUrl` on a page object is `browser.options.baseUrl`. Grid and local Cucumber step timeout is 120000. BrowserStack stays 180000. `clickJavascriptByPass` keeps a 60000 override. `changes/todo/page-headings.md` tracks standardising `heading` and `pageHeading`.

The revision-log rule previously said to append when a change "moves a decision in a Cursor rule, or changes how the suite runs". That was read as optional when no rule already named the old behaviour. The rule now requires a log section whenever the suite's run or config changes, even for cleanup, and says to add the Cursor rule line when the decision should stick.

Covers: `.cursor/rules/todo-done-log.mdc`, `.cursor/rules/proxy-sessions-report.mdc`, `changes/done/test-framework.md`, `changes/todo/README.md`.

## 68. Missing support keys do not throw yet

Lewis Magri, 2026-11-16 13:45 UTC, on 5b09689dcbd6

Commented out the type checks in `TestConfig.#string` and `TestConfig.#list` that called `#missing`. `ApiFactory.create` still builds every client up front and reads every support URL, so environments without a URL for an unused API were failing. `changes/todo/api-clients-on-demand.md` is the work to create clients when first needed and restore the throw.

Covers: `.cursor/rules/config-and-paths.mdc`, `changes/done/test-framework.md`.

## 69. Date-range isLocalAuthority step uses testMemory

Lewis Magri, 2026-11-16 15:24 UTC, on 05c4eeb0d963

The Then step `isLocalAuthority should be present only when set on the organisation` still read `this.response` and `this.expectedOrganisations` after the re-home. It now reads `this.testMemory`. A pack scan found no other `this.response` / `this.apis` / `this.expectedOrganisations` / `this.expectedError` left under `test/`. `TestMemory.expectedOrganisations` also names optional `name` and `isLocalAuthority` to match the fixtures.

Covers: `test/step-definitions/get-organisations-by-date-range.js`, `test/setup/test-memory.js`.

## 70. verifyPageHeading uses heading again

Lewis Magri, 2026-11-16 16:24 UTC, on a83707ab51db

Section 67's waitforTimeout cleanup had pointed `verifyPageHeading` at `pageHeading` (`$('h1')`). That skipped subclass getters such as Defra ID choose sign-in's `#replacementSelectIdentityProvider h1#header`, so real-IdP smoke failed after the replacement form appeared. Restored `this.heading`. `changes/todo/page-headings.md` notes not to switch it back until the getters are one name.

Covers: `changes/todo/page-headings.md`.

## 71. Page declares heading for the typechecker

Lewis Magri, 2026-11-16 16:26 UTC, on a83707ab51db

`verifyPageHeading` calls `this.heading`, but base `Page` only had `pageHeading`, so the editor reported `Property 'heading' does not exist on type 'Page'`. Added a default `heading` getter as `$('h1')` on `Page`. Subclasses that need a different selector still override it.

Covers: `changes/todo/page-headings.md`.

## 72. Duplicate h1 heading getters removed

Lewis Magri, 2026-11-16 16:39 UTC, on a83707ab51db

Base `Page` keeps `heading` as `$('h1')` only (no `pageHeading`). Removed the matching subclass getters. Non-`h1` overrides stay. `pay-service-charge` waits on `this.heading`. Moved `changes/todo/page-headings.md` to `changes/done/page-headings.md`.

Covers: `changes/done/page-headings.md`, `changes/done/test-framework.md`.

## 73. Grid CI specs for frontend and backend

Padmaja, 2026-11-17 11:57 UTC, on 88652c25baa0

`test:grid:ci:waste-organisation-backend` sets `CUCUMBER_EXTRA_TAGS` to `@smoke and @defra-id-stub` and specs `test/features/waste-organisation-frontend/**/*.feature` and `test/features/waste-organisation-backend/**/*.feature`. The grid default spec list no longer applies to that script, so admin UI stays out. Nested frontend features under `compatability/` and `security/` are included. `test:grid:ci:waste-organisation-frontend` is unchanged: the same tags and only the top-level files in `test/features/waste-organisation-frontend/`.

Covers: `.cursor/rules/test-framework.mdc`.

## 74. Zap-mode browser proxy may differ from HTTP_PROXY

Lewis Magri, 2026-11-17 20:39 UTC

One `HTTP_PROXY` cannot serve both a host-network Node runner and Chrome inside compose selenium. `TestEnv.browserProxy` reads `ZAP_PROXY_URL` only when `PROXY_MODE` is `zap`, otherwise `HTTP_PROXY`. `browserProxyCapability` uses that value. CDP still gives Chrome `HTTP_PROXY` only. Local `env.sh` sets `HTTP_PROXY=http://127.0.0.1:8080`, `ZAP_PROXY_URL=http://zap:8080`, and `NO_PROXY=127.0.0.1,localhost` so WebDriver to the grid stays direct.

Covers: `.cursor/rules/proxy-sessions-report.mdc`, `.cursor/rules/local-npm.mdc`, `changes/done/test-framework.md`.

## 75. ZapApi uses zapBaseUrl through HTTP_PROXY

Lewis Magri, 2026-11-17 20:47 UTC

`local.zap.config.json` has `zapBaseUrl` (`http://zap:8080`). `TestConfig.zapBaseUrl` reads it. `ZapApi`, `openZapSession`, `publishZapReports`, and `ApiFactory` construct `new ZapApi(zapBaseUrl, HTTP_PROXY, apiKey)` so REST calls go through the proxy to the compose hostname. `publishZapReports` takes `testConfig`.

Covers: `.cursor/rules/proxy-sessions-report.mdc`, `changes/done/test-framework.md`.

## 76. Chrome uses zapBaseUrl; drop ZAP_PROXY_URL

Lewis Magri, 2026-11-17 20:50 UTC

`browserProxyCapability` takes `testConfig` and in zap mode uses `zapBaseUrl` for Chrome. Removed `TestEnv.browserProxy` and `ZAP_PROXY_URL`. Local `env.sh` keeps `HTTP_PROXY` and `NO_PROXY` only for Node reachability.

Covers: `.cursor/rules/proxy-sessions-report.mdc`, `.cursor/rules/local-npm.mdc`, `changes/done/test-framework.md`.

## 77. GRID_HOST must be compose-visible when HTTP_PROXY is set

Lewis Magri, 2026-11-17 21:14 UTC

WebdriverIO sends hub requests through `HTTP_PROXY`. With ZAP, `GRID_HOST=127.0.0.1` fails because ZAP cannot reach host loopback; use `selenium-chrome` (or another compose DNS name). Dropped the `NO_PROXY` workaround from the local ZAP recipe. Rules and `env.sh` comments match that topology.

Covers: `.cursor/rules/proxy-sessions-report.mdc`, `.cursor/rules/local-npm.mdc`, `changes/done/test-framework.md`.

## 78. Admin UI signs in with Entra ID

Amir Intisar (Equal Experts), 2026-11-19 17:34 UTC, on 6bd16ce1c23e

`signInIfAsked` waits until the browser is on `login.microsoftonline.com` or back on the admin UI and not on `/login` or `/auth`. Local Docker and the admin UI CI are already signed in, so it returns without reading a password. On Entra it types `adminUiUsername` into `#i0116`, clicks Next, waits until `#i0118` is displayed, types `adminUiPassword`, and clicks Sign in. If Entra asks to stay signed in, it clicks No. `dev.config.json` `adminUiUsername` is `SA-dwt-test-admin-dev@defra.onmicrosoft.com`. The password stays `adminUiPassword` in `env.sh`.

Covers: `changes/ai-revision-log.md`.

## 79. Entra password field is the visible input

Amir Intisar (Equal Experts), 2026-11-19 17:43 UTC, on 6bd16ce1c23e

The username page keeps a hidden `#i0118`, so waiting for `#i0118` to be displayed never reached the password box. The password step now waits for the "Enter password" heading and types into `input#i0118.form-control`.

Covers: `changes/ai-revision-log.md`.

## 80. Entra selectors follow the live sign-in page

Amir Intisar (Equal Experts), 2026-11-19 21:54 UTC, on 6bd16ce1c23e

The dev admin UI still redirects to `login.microsoftonline.com`, then the email page, then the password page, then the admin home. `signInIfAsked` still returns without a password when that redirect never happens, which is the local floci-az path. The email field is `input#i0116[name="loginfmt"]`. The password field is `input#i0118[name="passwd"]:not([aria-hidden="true"])`, because the username page keeps a hidden `#i0118`. Next is `input#idSIButton9[value="Next"]` and Sign in is `input#idSIButton9[value="Sign in"]`. Stay signed in uses `input#idBtn_Back[value="No"]`, which does not match the password page Back button `button#idBtn_Back`. A displayed `#usernameError` or `#passwordError` fails the step with that text.

Covers: `changes/ai-revision-log.md`.

## 81. Signed-in check is the admin home

Amir Intisar (Equal Experts), 2026-11-19 22:06 UTC, on 6bd16ce1c23e

`verifyUserIsSignedIn` still waits until the URL is the admin home. It then checks the document title with `adminUiPageTitle('Home', environment)` and that the service navigation shows DWT admin portal, Software providers, and Waste organisations. The login scenario still does not assert anything on the Entra pages. `signInIfAsked` is unchanged.

Covers: `changes/ai-revision-log.md`.

## 82. Sign-in returns to the software providers page

Amir Intisar (Equal Experts), 2026-11-19 22:10 UTC, on 6bd16ce1c23e

`Login.feature` has a scenario that opens `/software-providers` before signing in, then checks the software providers page is displayed. `signInIfAsked` is unchanged, so a local floci-az session still skips the Entra form. The scenario is tagged `@browserstack-admin-ui`.

Covers: `changes/ai-revision-log.md`.

## 83. Cookies page follows the analytics section

Padmaja, 2026-11-25 12:02 UTC, on aaa22117debb

`GA_ENABLED` `true` makes `TestEnv.isGoogleAnalyticsEnabled` true. The cookies step passes that flag into `verifyCookiesInformationIsDisplayed`. With analytics cookies on the page, Essential cookies is `h2.govuk-heading-m:nth-child(6)` and its paragraph is the next `p.govuk-body`. Without that section, the check uses the first `h2.govuk-heading-m` and `h2 + p.govuk-body`. The terms intro is the paragraph after the `h1`.

Covers: `.cursor/rules/config-and-paths.mdc`.

## 84. v1.1 spreadsheet scenarios follow the suite tags

Padmaja, 2026-11-26 13:34 UTC, on e64bb37acaf6

The v1.1 upload and update features no longer carry `@debug`. Debug runs stay `DEBUG=true` and one `--spec`. The update feature no longer keeps the commented `@env_dev` and `@env_test` scenarios. `@env_*` is not part of the filter. The live scenarios stay `@defra-id-stub`, with `@issue=DR-82` on the feature and `@issue=DR-200` on the upload error outline.

Covers: `.cursor/rules/test-framework.mdc`.

## 85. An invalid browser session fails the scenario

Padmaja, 2026-11-27 15:37 UTC, on 21b6f7ac080f

`afterCommand` on the grid, local Chrome, and BrowserStack remembers `invalid session id`. `beforeScenario` clears that memory after `reloadSession`, so closing the previous browser does not fail the scenario. A later command, such as finding an element, still does. `afterScenario` releases pooled users, takes the failure screenshot, and expires stub users, then throws that error. Allure records the After hook as a failure. The scenario is not retried.

Covers: `.cursor/rules/proxy-sessions-report.mdc`.

## 86. Client-sync calls can use AWS STS tokens

John Gillett, 2026-11-30 14:36 UTC, on 21b6f7ac080f

`CLIENT_SYNC_STS_AUDIENCE` makes the client-sync API client send an AWS STS web identity token for that audience instead of basic auth, as CDP's service-to-service auth (DWTSPI-551). On CDP the token names this suite's role; locally, the shared compose's `aws-sts-stub` names `AWS_ACCESS_KEY_ID`. Unset keeps basic auth. `test/utils/sts-token.js` caches each token and renews it a minute before it expires. Bearer tokens are now always redacted from the Allure request headers, as they're live credentials. Adds `@aws-sdk/client-sts`.

Covers: `.cursor/rules/config-and-paths.mdc`.

## 87. Admin UI scan excludes client-sync and Floci

Amir Intisar (Equal Experts), 2026-11-24 23:34 UTC, on aaa22117debb

`local.zap.config.json` `zapProxyExcludeRegexes` also excludes `http://dwt-client-sync:3001`, `http://localhost:3005`, `http://127.0.0.1:3005`, `http://floci-az:4577`, and `http://floci-sts` on ports 4566 and 4599. An admin UI run with `PROXY_MODE=zap` still records the admin UI. Those hosts are left out of the report. The organisation-frontend scan does not call them, and `test:zap` is unchanged. The file also sets `adminUiBaseUrl` to `http://digital-waste-tracking-admin-ui:3000` and `adminUiUsername` to `local`. `ADMIN_UI_BASE_URL` still overrides `adminUiBaseUrl`.

Covers: `.cursor/rules/proxy-sessions-report.mdc`.

## 88. ZAP config has the external API URL

Amir Intisar (Equal Experts), 2026-11-25 09:09 UTC, on aaa22117debb

`local.zap.config.json` `wasteMovementExternalApiBaseUrl` is `http://localhost:3001`, the same value as `local.config.json`. The copy-credentials check reads that getter, so a `PROXY_MODE=zap` run expected `undefined` while the page showed `http://localhost:3001`.

Covers: `.cursor/rules/proxy-sessions-report.mdc`.

## 89. Client-sync stays off the ZAP proxy

Amir Intisar (Equal Experts), 2026-11-25 09:29 UTC, on aaa22117debb

`ApiFactory` builds `WasteMovementClientSyncAPI` with no proxy in every mode. `zap` still proxies the other service clients. `local.zap.config.json` `wasteMovementClientSyncApiBaseUrl` is `http://localhost:3005`, the same value as `local.config.json`. `DWT_CLIENT_SYNC_SERVICE_URL` still overrides it. The exclude list is unchanged. Client-sync is scanned in digital-waste-tracking-uat.

Covers: `.cursor/rules/proxy-sessions-report.mdc`.

## 90. Local client-sync stays on the Compose URL

Amir Intisar (Equal Experts), 2026-11-26 10:46 UTC, on aaa22117debb

`ApiFactory` rewrites client-sync to `https://ephemeral-protected.api.<environment>.cdp-int.defra.cloud/dwt-client-sync` only when `xapikey` is set and `ENVIRONMENT` is not `local`. `local` uses `wasteMovementClientSyncApiBaseUrl` from the support file, which `DWT_CLIENT_SYNC_SERVICE_URL` still overrides. A laptop key no longer points a Compose run at `ephemeral-protected.api.local.cdp-int.defra.cloud`.

Covers: `.cursor/rules/proxy-sessions-report.mdc`.

## 91. Client-sync goes through the ZAP proxy

Amir Intisar (Equal Experts), 2026-11-26 22:30 UTC, on aaa22117debb

`ApiFactory` gives `WasteMovementClientSyncAPI` the same proxy as the other service clients when `PROXY_MODE` is `zap`. `local.zap.config.json` `wasteMovementClientSyncApiBaseUrl` is `http://dwt-client-sync:3001`. `DWT_CLIENT_SYNC_SERVICE_URL` still overrides it. The `http://dwt-client-sync:3001` exclude stays, so those calls are left out of the report. `local.config.json` stays `http://localhost:3005` for a run that is not using the proxy.

Covers: `.cursor/rules/proxy-sessions-report.mdc`.

## 92. Client-sync follows the same xapikey rewrite

Amir Intisar (Equal Experts), 2026-11-26 22:50 UTC, on aaa22117debb

`ApiFactory` rewrites client-sync to `https://ephemeral-protected.api.<environment>.cdp-int.defra.cloud/dwt-client-sync` whenever `xapikey` is set, including when `ENVIRONMENT` is `local`. That matches the organisation backend and movement backend URLs. `DWT_CLIENT_SYNC_SERVICE_URL` does not apply on that path.

Covers: `.cursor/rules/proxy-sessions-report.mdc`.

## 93. ZAP alert filters post as form fields

Lewis Magri, 2026-12-02 16:55 UTC, on 68d82f8d5e4b

`addGlobalAlertFilter` posts `application/x-www-form-urlencoded` fields. `ZapApi` sends `ZAP_API_KEY` as the `X-ZAP-API-Key` header on every request. `#endpoint` no longer adds `apikey` to the query string. `GlobalAlertFilter` is the typedef in `test-config.js`. `zapGlobalAlertFilters` returns that array from the support file and no longer goes through `#list`.

Covers: `.cursor/rules/proxy-sessions-report.mdc`, `.cursor/rules/config-and-paths.mdc`.

## 94. Grid BiDi stays off the ZAP report

Amir Intisar (Equal Experts), 2026-12-03 12:48 UTC, on 91512faa074b

`local.zap.config.json` `zapProxyExcludeRegexes` includes `http://.*:4444.*` next to `http://selenium-chrome:4444.*`. Selenium standalone Chrome returns the BiDi websocket on the container's Docker bridge address, so the hostname exclude does not match it and rule 110005 records Chrome timing numbers as card numbers. Port 4444 is only the grid. The container IP is not hardcoded.

Covers: `.cursor/rules/proxy-sessions-report.mdc`.

## 95. The grid exclude is the port only

Amir Intisar (Equal Experts), 2026-12-03 12:53 UTC, on 91512faa074b

`http://selenium-chrome:4444.*` is removed from `zapProxyExcludeRegexes`. `http://.*:4444.*` already matches that hostname, and it also matches the container bridge address Selenium advertises for BiDi. Port 4444 is only the grid.

Covers: `.cursor/rules/proxy-sessions-report.mdc`.

## 96. Grid enforces WebDriver Classic

Evan Snoswell, 2026-12-04 13:51 UTC, on 7bc783af5b55

`wdio.grid.conf.js` sets `'wdio:enforceWebDriverClassic': true` on its Chrome capability so WebdriverIO does not open a WebDriver BiDi websocket to the grid. Proxying BiDi websockets through ZAP during repeated `reloadSession()` calls caused `session.subscribe` to hang until Cucumber's 120s hook timeout or `bidiResponseTimeout` (180s).

Covers: `.cursor/rules/proxy-sessions-report.mdc`.

## 97. Gherkin authoring guidance for frontend UAT

Tahir Bashir, 2026-12-02 09:59 UTC, on 329d19063db4

Adds an always-applied Cursor rule for writing and reviewing frontend UAT scenarios. The spreadsheet update example shows both login tags and reuses the existing processing and WTID outcome steps. The framework rule now limits its instruction to leave scenarios, step definitions and page objects alone to runner or configuration-only changes.

Covers: `.cursor/rules/gherkin-authoring.mdc`, `.cursor/rules/test-framework.mdc`.

## 98. Cookie scenarios stay on both login tags

Padmaja, 2026-12-07 15:19 UTC, on f8891ce6ca6a

The cookie banner scenarios (`@issue=DR-154`) and the cookie preference outlines (`@issue=DR-153`) stay tagged `@defra-id-stub` and `@defra-id-real`, so both regressions select them and `CUCUMBER_EXTRA_TAGS` chooses the login tag. `getRandomPage` is the signed-in pages again: account home, next action, and manage API code. A user who is not signed in opens the UK permit page before choosing a cookie preference. The new steps name `CucumberWorld`. `page-components.js` imports `Given`, `When`, and `Then` from `@wdio/cucumber-framework`.

Covers: `.cursor/rules/jsdoc-types.mdc`, `.cursor/rules/gherkin-feature-files.mdc`, `.cursor/rules/step-definitions.mdc`, `.cursor/rules/page-objects.mdc`.

## 99. An unsigned-in user can return after saving cookies

Padmaja, 2026-12-08 16:22 UTC, on ecc16a2bc84a

`CookiesInformation.feature` adds an outline tagged `@defra-id-stub`, `@defra-id-real`, and `@issue=DR-153`. A user who is not signed in chooses to use or refuse analytics cookies, then follows “Go back to the page you were looking at” and is checked on the UK permit page. Both regressions select the outline.

Covers: `.cursor/rules/gherkin-feature-files.mdc`, `.cursor/rules/step-definitions.mdc`, `.cursor/rules/page-objects.mdc`.

## 100. A signed-in user can return after saving cookies

Padmaja, 2026-12-08 16:30 UTC, on ecc16a2bc84a

`CookiesInformation.feature` adds a signed-in outline tagged `@defra-id-stub`, `@defra-id-real`, and `@issue=DR-154`. After choosing to use or refuse analytics cookies, the user chooses to return and is checked on the page they came from. A signed-in user comes from account home, next action, or manage API code. A user who is not signed in still comes from the UK permit page, which is now stored the same way. Both regressions select the outline.

Covers: `.cursor/rules/gherkin-feature-files.mdc`, `.cursor/rules/step-definitions.mdc`.

## 101. The cookie banner stays after sign-in

Padmaja, 2026-12-09 11:09 UTC, on 28e95050642c

`CookieBanner.feature` adds a scenario on the feature tags `@defra-id-stub`, `@defra-id-real`, and `@issue=DR-154`. A signed-in user is still asked about analytics cookies. Accepting them uses the same confirmation and recorded-preference checks as a user who is not signed in. Both regressions select the scenario.

Covers: `.cursor/rules/gherkin-feature-files.mdc`.

## 102. Signed-in cookie banner checks are two scenarios

Padmaja, 2026-12-09 11:15 UTC, on 28e95050642c

The signed-in cookie banner check in `CookieBanner.feature` is two scenarios on the same feature tags. One signs in and checks the user is still asked about analytics cookies. The other signs in, accepts analytics cookies, and uses the same confirmation and recorded-preference checks as a user who is not signed in. Both regressions select both scenarios.

Covers: `.cursor/rules/gherkin-feature-files.mdc`.

## 103. A second stub user joins the same organisation

Padmaja, 2026-12-10 11:56 UTC, on 444979adaaf2

`registerAndLoginViaStub` keeps the first user's Defra ID relationship on `testMemory.relationshipId`. `registerAnotherUserViaDefraIdStub` sends that relationship as `relationshipId` and `testMemory.organisationId` as `organisationId`. The service-charge scenario that signs in a second user of the same organisation was registering them with those two ids swapped, so the stub did not attach them to the organisation that already had a payment in progress.

Covers: `test/step-definitions/defra-id.js`.

## 104. An account with no admin role is refused

Amir Intisar (Equal Experts), 2026-12-10 07:49 UTC, on 08a6aa9bedae

`Login.feature` signs in with `adminUiDeniedUsername` and checks the no-access page on the home page, software providers, and waste organisations. A signed-in user who opens the sign-in page for software providers is sent there and shown the same page, not the sign-in form. The password is `adminUiDeniedPassword`. When `ENVIRONMENT` is `local`, those scenarios do not sign in, because floci-az signs in as an admin.

Covers: `.cursor/rules/config-and-paths.mdc`.

## 105. Admin UI CI skips incompatible scenarios

Amir Intisar (Equal Experts), 2026-12-10 08:44 UTC, on 08a6aa9bedae

`test:grid:admin-ui-ci` runs the same grid spec as `test:grid:admin-ui`, `test/features/waste-organisation-admin-ui/`. It sets `CUCUMBER_EXTRA_TAGS` to `not @CI_INCOMPATIBLE`. `test:grid:admin-ui` still runs every scenario in that folder.

Covers: `.cursor/rules/test-framework.mdc`.

## 106. The admin UI CI script matches the other CI names

Amir Intisar (Equal Experts), 2026-12-10 16:17 UTC, on e96f27b990d1

`test:grid:admin-ui-ci` is renamed to `test:grid:ci:admin-ui`. It still runs `test/features/waste-organisation-admin-ui/` on the grid with `CUCUMBER_EXTRA_TAGS` set to `not @CI_INCOMPATIBLE`. `test:grid:admin-ui` still runs every scenario in that folder.

Covers: `.cursor/rules/test-framework.mdc`.

## 107. The admin UI CI skip tag is @ci-incompatible

Amir Intisar (Equal Experts), 2026-12-14 16:39 UTC, on 38ddaf281e5f

`@CI_INCOMPATIBLE` is renamed to `@ci-incompatible` on the no-role login scenarios and the last-month waste organisations report. `test:grid:ci:admin-ui` sets `CUCUMBER_EXTRA_TAGS` to `not @ci-incompatible`. `test:grid:admin-ui` still runs every scenario in that folder.

Covers: `.cursor/rules/test-framework.mdc`.

## 108. Admin UI smoke is a grid script

Amir Intisar (Equal Experts), 2026-12-14 16:44 UTC, on 38ddaf281e5f

`test:grid:smoke:admin-ui` sits under `test:grid:admin-ui`. It runs `test/features/waste-organisation-admin-ui/` on `wdio.grid.conf.js` with `CUCUMBER_EXTRA_TAGS` set to `@admin-ui-smoke`. It does not set `ENVIRONMENT`. Perf-test, ext-test, and prod are chosen by the caller. `test:grid:admin-ui` still runs every scenario in that folder.

Covers: `.cursor/rules/test-framework.mdc`.

## 109. Admin UI smoke uses one client name

Amir Intisar (Equal Experts), 2026-12-14 16:49 UTC, on 38ddaf281e5f

`ADMIN_UI_SMOKE_CLIENT_NAME` (`TestEnv.adminUiSmokeClientName`) is the name for `the user generates credentials for a new client` when set and not blank. Unset keeps `uniqueClientName()`. `test:grid:smoke:admin-ui` exits before WebdriverIO when the variable is unset or blank. It still does not set `ENVIRONMENT` or the name.

Covers: `.cursor/rules/config-and-paths.mdc`, `.cursor/rules/test-framework.mdc`.

## 110. The admin UI smoke script does not check the client name

Amir Intisar (Equal Experts), 2026-12-14 16:52 UTC, on 38ddaf281e5f

`test:grid:smoke:admin-ui` no longer exits when `ADMIN_UI_SMOKE_CLIENT_NAME` is unset or blank. The variable is already set. The new-client step still uses `TestEnv.adminUiSmokeClientName` when it is set, and `uniqueClientName()` when it is not.

Covers: `.cursor/rules/test-framework.mdc`.

## 111. A smoke client left behind fails the scenario

Amir Intisar (Equal Experts), 2026-12-14 16:54 UTC, on 38ddaf281e5f

After a scenario that created `ADMIN_UI_SMOKE_CLIENT_NAME`, the software-provider After hook still deletes `createdClientId`, then deletes any other listed client with that name, then lists clients again. The scenario fails with `Client <name> was not deleted after the test` when that name is still listed. A scenario that did not create that name still only deletes `createdClientId`.

Covers: `.cursor/rules/config-and-paths.mdc`.

## 112. A 204 client delete is success

Amir Intisar (Equal Experts), 2026-12-14 17:01 UTC, on 38ddaf281e5f

The software-provider After hook no longer lists clients after deleting `createdClientId`. A 204 is a successful delete. A 404 is a client the scenario already deleted in the browser. 200 is also accepted. Any other status fails the scenario with `Deleting client <id> returned <status>`.

Covers: `.cursor/rules/config-and-paths.mdc`.

## 113. Production config is the admin UI values only

Amir Intisar (Equal Experts), 2026-12-14 17:03 UTC, on 38ddaf281e5f

`ENVIRONMENT=prod` loads `test/support/prod.config.json`. It has `adminUiBaseUrl`, `adminUiUsername`, `adminUiDeniedUsername`, `wasteMovementExternalApiBaseUrl` (`https://waste-tracking.api.defra.gov.uk`), and `wasteMovementClientSyncApiBaseUrl`. It has no service auth password. Prod client-sync auth is `CLIENT_SYNC_STS_AUDIENCE`.

Covers: `.cursor/rules/config-and-paths.mdc`, `.cursor/rules/test-framework.mdc`.

## 114. Admin UI smoke redacts Allure secrets

Amir Intisar (Equal Experts), 2026-12-14 18:27 UTC, on 38ddaf281e5f

When `npm_lifecycle_event` is `test:grid:smoke:admin-ui`, Allure request headers replace Basic `Authorization` with `[REDACTED]`, and a client list attachment replaces each `clientName` with `[REDACTED]`. `SmokeAllureReporter` replaces `elementSendKeys` text that is `adminUiPassword` or `adminUiDeniedPassword`, and `getElementText` of `[data-testid="client-secret"]`. `screenshotOnFailure` does not capture `/software-providers/credentials/`. Other runs are unchanged. Bearer tokens stay redacted on every run.

Covers: `.cursor/rules/config-and-paths.mdc`.

## 115. Ext-test has the external API URL

Amir Intisar (Equal Experts), 2026-12-16 18:47 UTC, on fd247eb46be2

`test/support/ext-test.config.json` includes `wasteMovementExternalApiBaseUrl`: `https://waste-movement-external-api.api.ext-test.cdp-int.defra.cloud`. The same host pattern is already in the dev, test, and perf-test support files.

Covers: `.cursor/rules/config-and-paths.mdc`.

## 116. iPhone sessions skip spreadsheet upload

Padmaja, 2026-12-18 14:20 UTC, on 2a98127026b4

Spreadsheet upload now skips when `deviceInfo` contains `iPhone`, the same way it already skipped when `deviceInfo` contains `Samsung Galaxy`. The upload and update steps in `test/step-definitions/upload-spreadsheet.js` call `UploadSpreadsheetPage.uploadSpreadsheet` only when the device is neither of those and `browserInfo` contains `chrome` or `MicrosoftEdge`. `isChromiumDesktop` in `test/utils/page-registry.js` uses the same check, so the `Upload successful` and `Spreadsheet update successful` page checks skip on iPhone as well. Desktop Chrome and Edge still upload. The cookies page assertion for `authenticity_token` is unchanged suite behaviour and is not part of this section.

Covers: BrowserStack smoke and compatibility runs. No Cursor rule previously named the Samsung Galaxy or iPhone upload skip.
