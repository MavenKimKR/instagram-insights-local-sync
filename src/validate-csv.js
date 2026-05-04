#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { loadConfig } = require("./lib/config");
const { parseCsv } = require("./lib/csv");
const { header, periods } = require("./lib/content-performance");

function toNumber(value) {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const numeric = Number(String(value).replace(/%$/, ""));
  return Number.isFinite(numeric) ? numeric : null;
}

function main() {
  const config = loadConfig();
  const csvPath = config.contentCsvPath;

  if (!fs.existsSync(csvPath)) {
    console.log("CSV validation skipped");
    console.log(`- file does not exist yet: ${path.relative(config.root, csvPath).replace(/\\/g, "/")}`);
    console.log("- it will be created on the first successful sync with --write-csv --append-new");
    return;
  }

  const rows = parseCsv(fs.readFileSync(csvPath, "utf8"));
  const actualHeader = rows[0] || [];
  const failures = [];
  const warnings = [];

  if (actualHeader.join(",") !== header.join(",")) {
    failures.push("header mismatch. Use data/content-performance.example.csv as the template.");
  }

  for (let index = 1; index < rows.length; index += 1) {
    const row = rows[index];
    const rowNumber = index + 1;
    const contentId = row[actualHeader.indexOf("content_id")] || `row ${rowNumber}`;
    const date = row[actualHeader.indexOf("published_date")];

    if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      warnings.push(`${contentId}: published_date should be YYYY-MM-DD`);
    }

    for (const period of periods) {
      const saved = toNumber(row[actualHeader.indexOf(`${period}_saved`)]);
      const reach = toNumber(row[actualHeader.indexOf(`${period}_reach`)]);
      const saveRate = toNumber(row[actualHeader.indexOf(`${period}_save_rate`)]);
      if (saved === null && reach === null && saveRate === null) continue;
      if (saved === null || reach === null || reach === 0 || saveRate === null) {
        warnings.push(`${contentId}: ${period} save-rate inputs are incomplete`);
        continue;
      }
      const expected = Math.round((saved / reach) * 1000) / 10;
      if (Math.abs(expected - saveRate) > 0.2) {
        warnings.push(`${contentId}: ${period}_save_rate ${saveRate} should be about ${expected}`);
      }
    }
  }

  if (failures.length > 0) {
    console.error("CSV validation failed:");
    for (const item of failures) console.error(`- ${item}`);
  }

  if (warnings.length > 0) {
    console.error("CSV validation warnings:");
    for (const item of warnings) console.error(`- ${item}`);
  }

  if (failures.length === 0 && warnings.length === 0) {
    console.log("CSV validation: ok");
  }

  process.exit(failures.length > 0 ? 2 : 0);
}

main();
