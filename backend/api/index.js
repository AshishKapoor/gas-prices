// Force writable paths before any dist/ module is loaded.
// /tmp is the only writable directory in Vercel's Lambda runtime.
process.env.DB_PATH = process.env.DB_PATH || "/tmp/weekend-rides/data/app.db";
process.env.UPLOAD_DIR = process.env.UPLOAD_DIR || "/tmp/weekend-rides/uploads";

let appPromise;

async function getApp() {
  if (!appPromise) {
    const { buildApp } = require("../dist/app");
    const { runMigrations } = require("../dist/database/migrate");

    runMigrations();

    appPromise = buildApp({ logger: false }).then(async (app) => {
      await app.ready();
      return app;
    });
  }

  return appPromise;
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
