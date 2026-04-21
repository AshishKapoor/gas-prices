const fs = require("fs");
const path = require("path");

const sourceDir = path.join(__dirname, "..", "src", "database", "migrations");
const targetDir = path.join(__dirname, "..", "dist", "database", "migrations");

fs.mkdirSync(targetDir, { recursive: true });

for (const entry of fs.readdirSync(sourceDir)) {
  if (!entry.endsWith(".sql")) continue;
  fs.copyFileSync(path.join(sourceDir, entry), path.join(targetDir, entry));
}
