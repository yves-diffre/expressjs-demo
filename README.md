# Express.js demo

An [Express.js](https://expressjs.com) demo.

Built with [Ajv](https://ajv.js.org), [Blades](https://blades.dev), [Busboy](https://github.com/mscdex/busboy), [CSRF Sync](https://github.com/Psifi-Solutions/csrf-sync), [Docker](https://www.docker.com), [DOMPurify](https://dompurify.com), [Double CSRF](https://github.com/Psifi-Solutions/csrf-csrf), [Floci](https://floci.io), [Handlebars](https://handlebarsjs.com), [HTML5 Boilerplate](https://html5boilerplate.com), [I18next](https://www.i18next.com), [Liquibase](https://www.liquibase.com), [Nginx](https://nginx.org), [Nodemailer](https://nodemailer.com), [Passport](https://www.passportjs.org) ([JWT](https://github.com/mikenicholson/passport-jwt) and [Local](https://github.com/jaredhanson/passport-local) strategies), [PostgreSQL](https://www.postgresql.org), [Redis](https://redis.io), [S3](https://aws.amazon.com/s3), [SES](https://aws.amazon.com/ses), [Terminus](https://github.com/godaddy/terminus), [TypeScript](https://www.typescriptlang.org) and [WhoDB](https://whodb.clidey.com).

Bundled with [Esbuild](https://esbuild.github.io) and [HTML Minifier Next](https://github.com/j9t/html-minifier-next).

Developed with [Biome](https://biomejs.dev), [Commitlint](https://commitlint.js.org), [EditorConfig](https://editorconfig.org), [Husky](https://typicode.github.io/husky), [Sonda](https://sonda.sh), [Tsx](https://tsx.is) and [VSCodium](https://vscodium.com).

Documented with [Redocly](https://redocly.com).

Observed with [Grafana LGTM stack](https://grafana.com) and [OpenTelemetry](https://opentelemetry.io).

Tested with [Artillery](https://www.artillery.io), [Jest](https://jestjs.io), [Playwright](https://playwright.dev) and [Testcontainers](https://testcontainers.com).

## Requirements

- [Docker Compose](https://docs.docker.com/compose/install)
- [Make](https://www.gnu.org/software/make)
- [Mkcert](https://github.com/FiloSottile/mkcert#installation)
- [Node.js](https://nodejs.org/en/download)

## How to use

### Setup and lifecycle

```bash
make setup
make start
make stop
make teardown
```

### Links

- [Demo application](https://www.expressjs-demo.localhost)
- [Floci dashboard](http://localhost:4566)
- [Grafana dashboard](http://localhost:3000)
- [WhoDB dashboard](http://localhost:8080)

### Seed

```bash
make seed
```

### Analyze, Bundle, lint and test

```bash
make analyze
make bundle
make lint
make test
```

### OpenAPI

```bash
make openapi
```

### Benchmark and E2E

```bash
make benchmark
make e2e
```
