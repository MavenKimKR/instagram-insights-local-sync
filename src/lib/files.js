const fs = require("fs");
const path = require("path");

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function stamp(date = new Date()) {
  return date.toISOString().replace(/[:.]/g, "-");
}

function dateFolder(date = new Date()) {
  const yyyy = String(date.getFullYear());
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return path.join(yyyy, mm, dd);
}

function writeRawJson(rawDir, prefix, data) {
  const targetDir = path.join(rawDir, dateFolder());
  ensureDir(targetDir);
  const filePath = path.join(targetDir, `${prefix}_${stamp()}.json`);
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  return filePath;
}

function relative(root, filePath) {
  return path.relative(root, filePath).replace(/\\/g, "/");
}

module.exports = {
  ensureDir,
  writeRawJson,
  relative
};
