// Minimal Browserless smoke check.
// Connects Playwright (Chromium over CDP) to a managed Browserless browser
// and loads a public page. The API token is read from BROWSERLESS_TOKEN.

import { loadEnvFile } from "node:process";
import { chromium } from "playwright-core";

// Load .env when present; existing environment variables take precedence.
try {
  loadEnvFile(".env");
} catch {
  // .env is optional.
}

const token = process.env.BROWSERLESS_TOKEN?.trim();
if (!token) {
  console.error(
    "BROWSERLESS_TOKEN is not set. Copy .env.example to .env and add your Browserless API token, or export BROWSERLESS_TOKEN."
  );
  process.exit(1);
}

const endpoint = (
  process.env.BROWSERLESS_ENDPOINT?.trim() ||
  "wss://production-sfo.browserless.io"
).replace(/\/+$/, "");
const targetUrl =
  process.env.BROWSERLESS_TARGET_URL?.trim() || "https://example.com/";
const encodedToken = encodeURIComponent(token);

// Never let the token appear in logs or error output.
const scrub = (text) =>
  String(text)
    .split(token)
    .join("***")
    .split(encodedToken)
    .join("***");

let browser;
try {
  browser = await chromium.connectOverCDP(`${endpoint}?token=${encodedToken}`);
  console.log(`Connected to Browserless at ${endpoint}`);

  // Use the default context so launch settings from Browserless are kept.
  const context = browser.contexts()[0];
  const page = await context.newPage();
  await page.goto(targetUrl, {
    waitUntil: "domcontentloaded",
    timeout: 30_000,
  });

  const title = await page.title();
  console.log(`Loaded ${page.url()}`);
  console.log(`Page title: ${title}`);

  if (!title) {
    throw new Error("The page returned an empty title");
  }
  console.log("Browserless smoke check passed.");
} catch (err) {
  console.error("Browserless smoke check failed:", scrub(err?.message || err));
  process.exitCode = 1;
} finally {
  if (browser) {
    await browser.close().catch(() => {});
  }
}
