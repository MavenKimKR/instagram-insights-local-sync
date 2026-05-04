#!/usr/bin/env node

const path = require("path");

const { loadConfig } = require("./lib/config");
const { getProfile } = require("./lib/instagram-api");

const config = loadConfig();
const LIVE = process.argv.includes("--live");
const STRICT = process.argv.includes("--strict") || LIVE;

function mask(value) {
  if (!value) return "(missing)";
  if (value.length <= 10) return "(set)";
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}

async function main() {
  console.log("Instagram Insights Local Sync setup check");
  console.log(`- env file: ${path.relative(config.root, config.envFile) || ".env.local"}`);
  console.log(`- API base: ${config.apiBase}`);
  console.log(`- API version: ${config.apiVersion}`);
  console.log(`- output CSV: ${path.relative(config.root, config.contentCsvPath).replace(/\\/g, "/")}`);
  console.log(`- raw JSON dir: ${path.relative(config.root, config.rawDir).replace(/\\/g, "/")}`);

  if (!config.accessToken) {
    console.log("- access token: missing");
    console.log("");
    console.log("Next action: copy .env.example to .env.local, then paste your Instagram access token.");
    if (STRICT) process.exit(2);
    return;
  }

  console.log(`- access token: found via ${config.accessTokenKey} (${mask(config.accessToken)})`);
  console.log("- local setup: ready");

  if (!LIVE) {
    console.log("");
    console.log("Run live test: node src/check-setup.js --live");
    return;
  }

  const result = await getProfile(config);
  console.log("");
  console.log("Live API test: ok");
  console.log(`- id: ${result.id || "(not returned)"}`);
  console.log(`- user_id: ${result.user_id || "(not returned)"}`);
  console.log(`- username: ${result.username || "(not returned)"}`);
  console.log(`- account_type: ${result.account_type || "(not returned)"}`);
  console.log(`- media_count: ${result.media_count ?? "(not returned)"}`);
}

main().catch((error) => {
  console.error("Setup check failed");
  console.error(`- ${error.message}`);
  process.exit(2);
});
