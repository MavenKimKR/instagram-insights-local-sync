const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const ENV_FILE = process.env.INSTAGRAM_ENV_FILE || path.join(ROOT, ".env.local");
const tokenKeys = ["INSTAGRAM_ACCESS_TOKEN", "META_IG_ACCESS_TOKEN", "META_ACCESS_TOKEN"];

function parseEnv(text) {
  const values = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    values[match[1]] = value;
  }
  return values;
}

function isPlaceholder(value) {
  return !value || /^(your_|YOUR_|example|EXAMPLE|changeme|CHANGE_ME|placeholder|PLACEHOLDER|xxx|XXX|<)/.test(value);
}

function resolveFromRoot(value) {
  if (!value) return value;
  return path.isAbsolute(value) ? value : path.join(ROOT, value);
}

function loadConfig() {
  const fileValues = fs.existsSync(ENV_FILE) ? parseEnv(fs.readFileSync(ENV_FILE, "utf8")) : {};
  const env = { ...fileValues, ...process.env };
  const tokenKey = tokenKeys.find((key) => !isPlaceholder(env[key]));

  return {
    root: ROOT,
    envFile: ENV_FILE,
    apiBase: env.INSTAGRAM_API_BASE || "https://graph.instagram.com",
    apiVersion: env.INSTAGRAM_API_VERSION || "v24.0",
    accessToken: tokenKey ? env[tokenKey] : "",
    accessTokenKey: tokenKey || "",
    instagramUserId: isPlaceholder(env.INSTAGRAM_USER_ID) ? "" : env.INSTAGRAM_USER_ID || "",
    rawDir: resolveFromRoot(env.INSTAGRAM_RAW_DIR || "data/raw/instagram"),
    contentCsvPath: resolveFromRoot(env.INSTAGRAM_CONTENT_CSV || "data/content-performance.csv")
  };
}

function requireToken(config) {
  if (!config.accessToken) {
    throw new Error("Missing INSTAGRAM_ACCESS_TOKEN. Copy .env.example to .env.local and paste your token.");
  }
}

module.exports = {
  loadConfig,
  requireToken,
  isPlaceholder
};
