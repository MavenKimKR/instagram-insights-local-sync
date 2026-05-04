#!/usr/bin/env node

const { loadConfig, requireToken } = require("./lib/config");
const { getProfile, getRecentMedia, getMediaInsightsSafe } = require("./lib/instagram-api");
const { writeRawJson, relative } = require("./lib/files");
const { updateContentPerformance } = require("./lib/content-performance");

function getArg(name, fallback = "") {
  const index = process.argv.indexOf(name);
  if (index >= 0 && process.argv[index + 1]) return process.argv[index + 1];
  return fallback;
}

function hasFlag(name) {
  return process.argv.includes(name);
}

async function main() {
  const config = loadConfig();
  requireToken(config);

  const limit = Number(getArg("--limit", "10"));
  const periods = getArg("--periods", "24h,48h,72h")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const writeCsv = hasFlag("--write-csv");
  const appendNew = hasFlag("--append-new");
  const overwrite = hasFlag("--overwrite");
  const forcePeriod = hasFlag("--force-period");
  const allowLate = hasFlag("--allow-late");
  const lateToleranceHours = Number(getArg("--late-tolerance-hours", "6"));
  const dryRun = hasFlag("--dry-run") || !writeCsv;
  const fetchedAt = new Date().toISOString();

  const profile = await getProfile(config);
  const mediaResponse = await getRecentMedia(config, { limit });
  const mediaItems = mediaResponse.data || [];
  const mediaInsights = [];

  for (const media of mediaItems) {
    const insight = await getMediaInsightsSafe(config, media.id);
    mediaInsights.push({ media, insight });
  }

  const rawPath = writeRawJson(config.rawDir, "sync-all", {
    fetched_at: fetchedAt,
    periods,
    profile,
    media: mediaResponse,
    media_insights: mediaInsights
  });

  console.log("Instagram sync-all fetched");
  console.log(`- account: ${profile.username || profile.id}`);
  console.log(`- media checked: ${mediaInsights.length}`);
  console.log(`- raw: ${relative(config.root, rawPath)}`);

  if (!writeCsv) {
    console.log("- CSV: skipped (add --write-csv to update data/content-performance.csv)");
    return;
  }

  for (const period of periods) {
    const result = updateContentPerformance(config.contentCsvPath, mediaInsights, {
      period,
      appendNew,
      overwrite,
      forcePeriod,
      allowLate,
      lateToleranceHours,
      fetchedAt,
      dryRun
    });

    console.log(`- CSV ${period}: updated=${result.updated}, appended=${result.appended}, skipped=${result.skipped.length}`);
    for (const item of result.skipped.slice(0, 8)) {
      console.log(`  - skipped ${item.media_id}: ${item.reason}`);
    }
  }

  if (dryRun) console.log("- CSV mode: dry-run");
}

main().catch((error) => {
  console.error("sync-all failed");
  console.error(`- ${error.message}`);
  process.exit(2);
});
