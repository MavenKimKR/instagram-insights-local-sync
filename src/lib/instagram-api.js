const { requestJson } = require("./http");

const defaultMediaFields = [
  "id",
  "caption",
  "media_type",
  "media_product_type",
  "permalink",
  "timestamp",
  "thumbnail_url",
  "username",
  "like_count",
  "comments_count"
];

const defaultInsightMetrics = ["views", "reach", "likes", "comments", "shares", "saved", "total_interactions"];

function endpoint(config, pathname) {
  const cleanBase = config.apiBase.replace(/\/$/, "");
  const cleanPath = pathname.replace(/^\//, "");
  return new URL(`${cleanBase}/${config.apiVersion}/${cleanPath}`);
}

async function graphGet(config, pathname, params = {}) {
  const url = endpoint(config, pathname);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
  }
  url.searchParams.set("access_token", config.accessToken);
  return requestJson(url);
}

async function getProfile(config) {
  return graphGet(config, "me", {
    fields: "id,user_id,username,account_type,media_count"
  });
}

async function getRecentMedia(config, options = {}) {
  const limit = options.limit || 25;
  return graphGet(config, "me/media", {
    fields: (options.fields || defaultMediaFields).join(","),
    limit
  });
}

async function getMediaInsights(config, mediaId, options = {}) {
  const metrics = options.metrics || defaultInsightMetrics;
  return graphGet(config, `${mediaId}/insights`, {
    metric: metrics.join(",")
  });
}

async function getMediaInsightsSafe(config, mediaId, options = {}) {
  const metrics = options.metrics || defaultInsightMetrics;
  const result = {
    media_id: mediaId,
    data: [],
    errors: []
  };

  try {
    const response = await getMediaInsights(config, mediaId, { metrics });
    result.data = response.data || [];
    return result;
  } catch (error) {
    result.errors.push({ metric: metrics.join(","), message: error.message });
  }

  for (const metric of metrics) {
    try {
      const response = await getMediaInsights(config, mediaId, { metrics: [metric] });
      result.data.push(...(response.data || []));
    } catch (error) {
      result.errors.push({ metric, message: error.message });
    }
  }

  return result;
}

module.exports = {
  defaultMediaFields,
  defaultInsightMetrics,
  getProfile,
  getRecentMedia,
  getMediaInsights,
  getMediaInsightsSafe
};
