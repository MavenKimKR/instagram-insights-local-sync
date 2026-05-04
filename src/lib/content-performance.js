const fs = require("fs");
const { readCsv, writeCsv } = require("./csv");

const periods = ["24h", "48h", "72h"];
const metricNames = ["saved", "reach", "views", "likes", "comments", "shares", "total_interactions", "save_rate"];

const header = [
  "published_at",
  "published_date",
  "content_id",
  "media_id",
  "shortcode",
  "format",
  "caption",
  "permalink",
  "media_type",
  "media_product_type",
  "username",
  ...periods.flatMap((period) => metricNames.map((name) => `${period}_${name}`)),
  "notes"
];

const periodHours = {
  "24h": 24,
  "48h": 48,
  "72h": 72
};

function shortcodeFromPermalink(permalink) {
  const match = String(permalink || "").match(/instagram\.com\/(?:p|reel|tv)\/([^/?#]+)/i);
  return match ? match[1] : "";
}

function contentIdForMedia(media) {
  const shortcode = shortcodeFromPermalink(media.permalink);
  return shortcode ? `ig_${shortcode}` : `ig_${media.id}`;
}

function formatForMedia(media) {
  if (media.media_product_type === "REELS") return "reel";
  if (media.media_type === "CAROUSEL_ALBUM") return "carousel";
  if (media.media_type === "IMAGE") return "image";
  if (media.media_type === "VIDEO") return "video";
  return "unknown";
}

function dateOnly(timestamp, timeZone = "UTC") {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return String(timestamp || "").slice(0, 10);
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function latestMetricValue(insight, metricName) {
  const item = (insight.data || []).find((metric) => metric.name === metricName);
  if (!item || !Array.isArray(item.values) || item.values.length === 0) return "";
  const value = item.values[item.values.length - 1].value;
  return typeof value === "number" ? value : "";
}

function hoursSince(timestamp, fetchedAt) {
  const start = new Date(timestamp).getTime();
  const end = new Date(fetchedAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  return (end - start) / (1000 * 60 * 60);
}

function periodStatus(media, period, options = {}) {
  const targetHours = periodHours[period];
  const ageHours = hoursSince(media.timestamp, options.fetchedAt || new Date().toISOString());
  const lateToleranceHours = Number.isFinite(Number(options.lateToleranceHours)) ? Number(options.lateToleranceHours) : 6;
  if (ageHours === null) return { ok: false, reason: "invalid timestamp" };
  if (!options.forcePeriod && ageHours < targetHours) {
    return {
      ok: false,
      reason: `${period} not due yet (${ageHours.toFixed(1)}h since publish)`
    };
  }
  if (!options.forcePeriod && !options.allowLate && ageHours > targetHours + lateToleranceHours) {
    return {
      ok: false,
      reason: `${period} window passed (${ageHours.toFixed(1)}h since publish)`
    };
  }
  return {
    ok: true,
    ageHours
  };
}

function buildMetrics(insight) {
  return {
    reach: latestMetricValue(insight, "reach"),
    saved: latestMetricValue(insight, "saved"),
    shares: latestMetricValue(insight, "shares"),
    views: latestMetricValue(insight, "views"),
    likes: latestMetricValue(insight, "likes"),
    comments: latestMetricValue(insight, "comments"),
    total_interactions: latestMetricValue(insight, "total_interactions")
  };
}

function ensureCsvRows(filePath) {
  if (!fs.existsSync(filePath)) return [header];
  const rows = readCsv(filePath);
  if (rows.length === 0) return [header];
  return rows;
}

function columnIndex(columnName) {
  return header.indexOf(columnName);
}

function setCell(row, columnName, value) {
  const index = columnIndex(columnName);
  if (index >= 0 && value !== undefined && value !== null) row[index] = String(value);
}

function appendNote(existing, addition) {
  if (!existing) return addition;
  if (existing.includes(addition)) return existing;
  return `${existing} ${addition}`;
}

function seedBaseCells(row, media) {
  const shortcode = shortcodeFromPermalink(media.permalink);
  setCell(row, "published_at", media.timestamp || "");
  setCell(row, "published_date", dateOnly(media.timestamp));
  setCell(row, "content_id", contentIdForMedia(media));
  setCell(row, "media_id", media.id || "");
  setCell(row, "shortcode", shortcode);
  setCell(row, "format", formatForMedia(media));
  setCell(row, "caption", media.caption || "");
  setCell(row, "permalink", media.permalink || "");
  setCell(row, "media_type", media.media_type || "");
  setCell(row, "media_product_type", media.media_product_type || "");
  setCell(row, "username", media.username || "");
}

function findRow(rows, media) {
  const mediaId = media.id || "";
  const permalink = media.permalink || "";
  const shortcode = shortcodeFromPermalink(permalink);
  const autoId = contentIdForMedia(media);

  return rows.findIndex((row, index) => {
    if (index === 0) return false;
    return (
      row[columnIndex("content_id")] === autoId ||
      row[columnIndex("media_id")] === mediaId ||
      (shortcode && row[columnIndex("shortcode")] === shortcode) ||
      (permalink && row[columnIndex("permalink")] === permalink)
    );
  });
}

function periodHasValues(row, period) {
  return metricNames
    .filter((name) => name !== "save_rate")
    .some((name) => String(row[columnIndex(`${period}_${name}`)] || "").trim() !== "");
}

function updateContentPerformance(filePath, mediaInsights, options = {}) {
  const period = options.period || "24h";
  if (!periods.includes(period)) throw new Error(`Unsupported period: ${period}`);

  const rows = ensureCsvRows(filePath);
  let updated = 0;
  let appended = 0;
  const skipped = [];

  if (rows[0].join(",") !== header.join(",")) {
    throw new Error("CSV header mismatch. Start from data/content-performance.example.csv or delete the generated CSV and retry.");
  }

  for (const item of mediaInsights) {
    const media = item.media;
    const insight = item.insight || {};
    const metrics = buildMetrics(insight);
    const timing = periodStatus(media, period, options);
    if (!timing.ok) {
      skipped.push({ media_id: media.id, permalink: media.permalink, reason: timing.reason });
      continue;
    }

    let rowIndex = findRow(rows, media);
    if (rowIndex < 0) {
      if (!options.appendNew) {
        skipped.push({ media_id: media.id, permalink: media.permalink, reason: "no matching CSV row" });
        continue;
      }
      const row = new Array(header.length).fill("");
      seedBaseCells(row, media);
      rows.push(row);
      rowIndex = rows.length - 1;
      appended += 1;
    }

    const row = rows[rowIndex];
    seedBaseCells(row, media);

    if (periodHasValues(row, period) && !options.overwrite) {
      skipped.push({ media_id: media.id, permalink: media.permalink, reason: `${period} columns already have values` });
      continue;
    }

    for (const metricName of Object.keys(metrics)) {
      setCell(row, `${period}_${metricName}`, metrics[metricName]);
    }
    if (metrics.saved !== "" && metrics.reach !== "" && Number(metrics.reach) > 0) {
      setCell(row, `${period}_save_rate`, Math.round((Number(metrics.saved) / Number(metrics.reach)) * 1000) / 10);
    }

    const noteIndex = columnIndex("notes");
    const noteBits = [`API:${period}`];
    if ((insight.errors || []).length > 0) noteBits.push(`metric_errors=${insight.errors.length}`);
    row[noteIndex] = appendNote(row[noteIndex], noteBits.join(" "));
    updated += 1;
  }

  if (!options.dryRun && (updated > 0 || appended > 0)) writeCsv(filePath, rows);

  return { updated, appended, skipped };
}

module.exports = {
  header,
  periods,
  metricNames,
  shortcodeFromPermalink,
  contentIdForMedia,
  dateOnly,
  hoursSince,
  periodStatus,
  updateContentPerformance
};
