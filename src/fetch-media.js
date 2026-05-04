#!/usr/bin/env node

const { loadConfig, requireToken } = require("./lib/config");
const { getProfile, getRecentMedia } = require("./lib/instagram-api");
const { writeRawJson, relative } = require("./lib/files");

function getArg(name, fallback) {
  const index = process.argv.indexOf(name);
  if (index >= 0 && process.argv[index + 1]) return process.argv[index + 1];
  return fallback;
}

async function main() {
  const config = loadConfig();
  requireToken(config);

  const limit = Number(getArg("--limit", "25"));
  const profile = await getProfile(config);
  const media = await getRecentMedia(config, { limit });
  const rawPath = writeRawJson(config.rawDir, "media-list", {
    fetched_at: new Date().toISOString(),
    profile,
    media
  });

  console.log("Instagram recent media fetched");
  console.log(`- account: ${profile.username || profile.id}`);
  console.log(`- media count: ${(media.data || []).length}`);
  console.log(`- raw: ${relative(config.root, rawPath)}`);
}

main().catch((error) => {
  console.error("fetch-media failed");
  console.error(`- ${error.message}`);
  process.exit(2);
});
