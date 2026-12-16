digital-waste-tracking-fe-uat

The template to create a service that runs WDIO tests against an environment.

- [Local Development](#local-development)
  - [Requirements](#requirements)
    - [Node.js](#nodejs)
  - [Setup](#setup)
  - [Running local tests](#running-local-tests)
  - [Debugging local tests](#debugging-local-tests)
- [Production](#production)
  - [Running the tests](#running-the-tests)
- [Licence](#licence)
  - [About the licence](#about-the-licence)

## Local Development

### Requirements

#### Node.js

Please install [Node.js](http://nodejs.org/) `>= v22.23.4` and [npm](https://nodejs.org/) `>= v9`. You will find it
easier to use the Node Version Manager [nvm](https://github.com/creationix/nvm).

The Node.js version was bumped because of CVEs.

To use the correct version of Node.js for this application, via nvm:

```bash
nvm use
```

#### Java

In order to use the Allure test report, you need a Java runtime installed.
See [OpenJDK](https://openjdk.org/install/)

### Setup

Clone the repository and change into this project directory:

```bash
git clone <repository-url>
cd digital-waste-tracking-fe-uat
```

Install application dependencies:

```bash
npm install
```

Create a local environment file from the template:

```bash
cp env.sh.template env.sh
```

Update `env.sh` with the values for the environment you want to test against. Use `env.sh.template` as the source of required variable names. Do not commit `env.sh`; it is ignored by git because it contains secrets.

### Running local tests

Start application you are testing on the url specified in `baseUrl` [wdio.local.conf.js](wdio.local.conf.js)

```bash
PROFILE=local:smoke:defra-id-stub npm run source:clean:test:report
```

Set `PROFILE` to the runner after `test:`. `source:clean:test:report` sources `env.sh` and then runs `npm test`. The test scripts do not source `env.sh`. CDP and GitHub set `PROFILE` and call `npm test`. `ENVIRONMENT` chooses the URLs. The runner chooses the driver and the suite. Local Chrome, the grid (`wdio.grid.conf.js`), and BrowserStack each have:

- `regression:defra-id-stub` is `not @smoke and @defra-id-stub`
- `regression:defra-id-real` is `not @smoke and @defra-id-real`
- `smoke:defra-id-stub` is `@smoke and @defra-id-stub`, and `smoke:defra-id-real` is `@smoke and @defra-id-real`
- `debug` sets `DEBUG=true` and does not add a tag. Pass one feature with `--spec`.
- `admin-ui` runs `test/features/waste-organisation-admin-ui/`. BrowserStack also filters to `@browserstack-admin-ui`. `grid:smoke:admin-ui` is that same grid spec with `@admin-ui-smoke`. Set `ENVIRONMENT` to `perf-test`, `ext-test`, or `prod`. `ADMIN_UI_SMOKE_CLIENT_NAME` is the client name and is already set.

```bash
PROFILE=local:regression:defra-id-stub npm run source:clean:test:report
PROFILE=grid:smoke:defra-id-stub npm run source:clean:test:report
PROFILE=local:admin-ui npm run source:clean:test:report
```

`npm test` is `test:${PROFILE}`. Set `PROFILE` to the runner after `test:`, for example `grid:smoke:defra-id-stub`. Pair a where that has the stub with `regression:defra-id-stub` or `smoke:defra-id-stub`, and a where that has real Defra ID with `regression:defra-id-real` or `smoke:defra-id-real`.

`PROFILE=zap` runs `AnalyseZapReport.feature` on the grid with `@zap`. That scenario attaches the saved ZAP files to the Allure report. GitHub CI is where this runs. On a laptop, after a scan has written `zap-report/`, use `PROFILE=zap npm run source:clean:test:report`.

### Running local tests against remote dev backend

When running from a local machine against protected CDP backend APIs, in `env.sh` set:

```bash
export xapikey=<cdp-api-key>
```

### Running local tests with digital-waste-tracking-admin-ui

Local Docker and the admin UI CI sign in with floci-az when the browser opens the admin UI. No username or password is entered.

On a CDP environment the browser is sent to Microsoft Entra ID. The username is `adminUiUsername` in that environment's support file. The password is `adminUiPassword` in `env.sh`. An account with no admin role is `adminUiDeniedUsername` in the same file, and its password is `adminUiDeniedPassword` in `env.sh`. When `ENVIRONMENT` is `local`, those scenarios do not sign in with that account.

The admin UI address is `adminUiBaseUrl` in the support JSON. `ADMIN_UI_BASE_URL` overrides it when set.

Run the admin UI on local Chrome with `PROFILE=local:admin-ui npm run source:clean:test:report`. The admin UI's CI runs the same features with `PROFILE=grid:admin-ui npm test`, against its compose stack with Chrome in a container, through ZAP, then `npm run test:zap` (see the admin UI's README). `PROFILE=grid:smoke:admin-ui` runs the scenarios tagged `@admin-ui-smoke` on the grid. Set `ENVIRONMENT` to `perf-test`, `ext-test`, or `prod` for those targets. `ENVIRONMENT=prod` reads `test/support/prod.config.json`, which has the admin UI URLs and usernames only. Client-sync uses `CLIENT_SYNC_STS_AUDIENCE`. `ADMIN_UI_SMOKE_CLIENT_NAME` is already set, and every new software-provider client uses it. A 204 from the client-sync delete is a successful delete.

## Production

### Running the tests

Tests are run from the CDP-Portal under the Test Suites section. Before any changes can be run, a new docker image must be built, this will happen automatically when a pull request is merged into the `main` branch.
You can check the progress of the build under the actions section of this repository. Builds typically take around 1-2 minutes.

The results of the test run are made available in the portal.

## Requirements of CDP Environment Tests

1. Your service builds as a docker container using the `.github/workflows/publish.yml`
   The workflow tags the docker images allowing the CDP Portal to identify how the container should be run on the platform.
   It also ensures its published to the correct docker repository.

2. The Dockerfile's entrypoint script should return exit code of 0 if the test suite passes or 1/>0 if it fails

3. Test reports should be published to S3 using `npm run report:publish`, which runs `./bin/publish-tests.sh`

## Running on GitHub

Alternatively you can run the test suite as a GitHub workflow.
Test runs on GitHub are not able to connect to the CDP Test environments. Instead, they run the tests against a version of the services running in docker.
A docker compose `compose.yml` is included as a starting point, which includes the databases (mongodb, redis) and infrastructure (localstack) pre-setup.

Steps:

1. Edit the compose.yml to include your services.
2. Modify the scripts in docker/scripts to pre-populate the database, if required and create any localstack resources.
3. Set up the workflow trigger in `.github/workflows/journey-tests`.

By default, the provided workflow will run when triggered manually from GitHub or when triggered by another workflow.

If you want to use the repository exclusively for running docker composed based test suites consider displaying the publish.yml workflow.

## BrowserStack

BrowserStack uses `wdio.browserstack.conf.js`. Set `PROFILE` to `browserstack:regression:defra-id-stub`, `browserstack:regression:defra-id-real`, `browserstack:smoke:defra-id-stub`, `browserstack:smoke:defra-id-real`, `browserstack:debug`, `browserstack:admin-ui`, `browserstack:compatibility:defra-id-stub`, or `browserstack:compatibility:defra-id-real`. On a laptop, run `source:clean:test:report`. Smoke, compatibility, and admin-ui use the full browser list. Ext-test and the other BrowserStack runners use Windows Chrome. See the CDP Documentation for more details.

## DWT Admin tool UI

- **Backend** (`GetOrganisationsByDateRange.feature`): tests the new Organisation Backend API that returns organisations registered between a start and end date.
- **Admin tool UI**: `Login.feature` (admin portal sign-in) and `WasteOrganisationsReport.feature` (report that uses the organisations API to list organisations and download CSV for a date range).
  - The MongoDB seed script (`test/utils/test-data-organisations.js`) must be run before the report tests. In shared environments (dev, test) this only needs to be done once; for local runs, insert the data into MongoDB before running the tests.
- **BrowserStack**: `PROFILE=browserstack:admin-ui` runs the scenarios tagged `@browserstack-admin-ui` on the full browser list.

## Licence

THIS INFORMATION IS LICENSED UNDER THE CONDITIONS OF THE OPEN GOVERNMENT LICENCE found at:

<http://www.nationalarchives.gov.uk/doc/open-government-licence/version/3>

The following attribution statement MUST be cited in your products and applications when using this information.

> Contains public sector information licensed under the Open Government licence v3

### About the licence

The Open Government Licence (OGL) was developed by the Controller of Her Majesty's Stationery Office (HMSO) to enable
information providers in the public sector to license the use and re-use of their information under a common open
licence.

It is designed to encourage use and re-use of information freely and flexibly, with only a few conditions.
