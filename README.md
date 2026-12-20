# PYTHON ACADEMY

Android app for learning Python from beginner to advanced. Persian, offline-first.

- 19 courses, 68 lessons, 20 projects
- Progress tracking, bookmarks, notes, quizzes
- Dark/light theme, adjustable font size

## Build

Push to `main` triggers GitHub Actions (`.github/workflows/build-apk.yml`) which builds Debug and Release APKs and publishes a GitHub Release.

## Signing (production)

For a signed release APK, add these repository secrets and update the workflow's signing config:
- `KEYSTORE_BASE64` (base64 of keystore)
- `KEYSTORE_PASSWORD`
- `KEY_ALIAS`
- `KEY_PASSWORD`


## Browserless smoke check

`scripts/browserless-smoke.mjs` is a small Playwright workflow. It connects Chromium over CDP to a managed [Browserless](https://www.browserless.io/) browser and loads a public page (`https://example.com/`). It needs Node 22 or newer.

1. Create a free account at <https://browserless.io/signup> and copy your API token from <https://browserless.io/account/>.
2. Install dependencies:

   ```bash
   npm ci
   ```

3. Copy `.env.example` to `.env` (git-ignored) and set `BROWSERLESS_TOKEN` to your token:

   ```bash
   cp .env.example .env
   ```

4. Run the check:

   ```bash
   npm run browserless:smoke
   ```

   A pass prints `Page title: Example Domain` and `Browserless smoke check passed.`

Environment variables:

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `BROWSERLESS_TOKEN` | yes | — | API token from the Browserless dashboard |
| `BROWSERLESS_ENDPOINT` | no | `wss://production-sfo.browserless.io` | Regional endpoint (`production-lon.browserless.io` or `production-ams.browserless.io`) |
| `BROWSERLESS_TARGET_URL` | no | `https://example.com/` | Public page to load |

The script never prints the token and removes it from error output.
