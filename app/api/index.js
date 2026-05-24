const fs = require("fs");
const os = require("os");
const path = require("path");

const runtimeRoot = path.join(os.tmpdir(), "weekend-rides");

function resolveRuntimePath(envValue, ...fallbackParts) {
  const fallbackPath = path.join(runtimeRoot, ...fallbackParts);

  if (!envValue) return fallbackPath;
  if (path.isAbsolute(envValue)) return envValue;

  return path.join(runtimeRoot, envValue.replace(/^\.\/?/, ""));
}

// Set explicit writable paths before any compiled module is loaded.
process.env.DB_PATH = resolveRuntimePath(process.env.DB_PATH, "data", "app.db");
process.env.UPLOAD_DIR = resolveRuntimePath(process.env.UPLOAD_DIR, "uploads");

let bootstrapPromise;

async function getApp() {
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      fs.mkdirSync(path.dirname(process.env.DB_PATH), { recursive: true });
      fs.mkdirSync(process.env.UPLOAD_DIR, { recursive: true });

      const { buildApp } = require("../dist/app");
      const { runMigrations } = require("../dist/database/migrate");
      const { seedAllIfEmpty } = require("../dist/bootstrap");

      runMigrations();
      await seedAllIfEmpty();

      const app = await buildApp({ logger: false });
      await app.ready();
      return app;
    })();
  }

  return bootstrapPromise;
}

module.exports = async (req, res) => {
  try {
    const app = await getApp();

    await new Promise((resolve, reject) => {
      res.on("finish", resolve);
      res.on("error", reject);
      app.server.emit("request", req, res);
    });
  } catch (error) {
    console.error(error);
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(
      JSON.stringify({
        error: "Internal Server Error",
        detail: error instanceof Error ? error.message : String(error),
      }),
    );
  }
};
