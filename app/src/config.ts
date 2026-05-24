import "dotenv/config";
import os from "os";
import path from "path";

function resolveDbPath(): string {
  const envValue = process.env.DB_PATH;
  if (envValue) {
    if (path.isAbsolute(envValue)) return envValue;
    return path.join(os.tmpdir(), "petrol-prices", envValue.replace(/^\.\/?/, ""));
  }

  const isServerless =
    process.env.VERCEL === "1" ||
    !!process.env.VERCEL_ENV ||
    !!process.env.AWS_LAMBDA_FUNCTION_NAME;

  const root = isServerless
    ? path.join(os.tmpdir(), "petrol-prices")
    : process.cwd();

  return path.join(root, "data", "app.db");
}

export const config = {
  port: parseInt(process.env.PORT ?? "3000", 10),
  host: process.env.HOST ?? "localhost",
  fxSourceUrl: process.env.FX_SOURCE_URL ?? 'https://open.er-api.com/v6/latest/INR',
  fxCacheTtlHours: parseInt(process.env.FX_CACHE_TTL_HOURS ?? '24', 10),
  newsSourceUrls: (process.env.NEWS_SOURCE_URLS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean),
  economyWorldBankBaseUrl: process.env.ECONOMY_WORLDBANK_BASE_URL ?? 'https://api.worldbank.org/v2',
  ethanolSourceUrl: process.env.ETHANOL_SOURCE_URL ?? '',
  get dbPath() {
    return resolveDbPath();
  },
};
