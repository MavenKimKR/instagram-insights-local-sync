const https = require("https");

function requestJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          body += chunk;
        });
        response.on("end", () => {
          let json = null;
          try {
            json = body ? JSON.parse(body) : null;
          } catch {
            reject(new Error(`non-JSON response (${response.statusCode})`));
            return;
          }
          if (response.statusCode < 200 || response.statusCode >= 300) {
            const message = json && json.error && json.error.message ? json.error.message : `HTTP ${response.statusCode}`;
            const error = new Error(message);
            error.response = json;
            reject(error);
            return;
          }
          resolve(json);
        });
      })
      .on("error", reject);
  });
}

module.exports = { requestJson };
