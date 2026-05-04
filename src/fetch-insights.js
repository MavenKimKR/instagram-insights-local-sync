#!/usr/bin/env node

const { loadConfig, requireToken } = require("./lib/config");
const { getMediaInsightsSafe } = require("./lib/instagram-api");
const { writeRawJson, relative } = require("./lib/files");

function getArg(name, fallback = "") {
  const index = process.argv.indexOf(name);
  if (index >= 0 && process.argv[index + 1]) return process.argv[index + 1];
  return fallback;
}

async function main() {
  const config = loadConfig();
  requireToken(config);

  const mediaId = getArg("--media-id");
  if (!mediaId) throw new Error("Use --media-id <instagram_media_id>");

  const metricsArg = getArg("--metrics");
  const metrics = metricsArg ? metricsArg.split(",").map((value) => value.trim()).filter(Boolean) : undefined;
  const insight = await getMediaInsightsSafe(config, mediaId, { metrics });
  const rawPath = writeRawJson(config.rawDir, `media-insights_${mediaId}`, {
    fetched_at: new Date().toISOString(),
    insight
  });

  console.log("Instagram media insights fetched");
  console.log(`- media id: ${mediaId}`);
  console.log(`- metrics returned: ${(insight.data || []).map((item) => item.name).join(", ") || "(none)"}`);
  if (insight.errors.length > 0) console.log(`- metric errors: ${insight.errors.length}`);
  console.log(`- raw: ${relative(config.root, rawPath)}`);
}

main().catch((error) => {
  console.error("fetch-insights failed");
  console.error(`- ${error.message}`);
  process.exit(2);
});
