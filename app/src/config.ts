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
  get dbPath() {
    return resolveDbPath();
  },
};
