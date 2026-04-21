// Ensure writable /tmp path is used regardless of build-cache state.
// VERCEL=1 is build-time only; set it here so dist/config.js sees it at runtime.
process.env.VERCEL = "1";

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
