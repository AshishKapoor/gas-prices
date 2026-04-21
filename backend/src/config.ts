import "dotenv/config";
import os from "os";
import path from "path";

const isServerlessRuntime =
  process.env.VERCEL === "1" ||
  !!process.env.VERCEL_ENV ||
  !!process.env.AWS_LAMBDA_FUNCTION_NAME ||
  !!process.env.LAMBDA_TASK_ROOT;

const writableRoot = isServerlessRuntime
  ? path.join(os.tmpdir(), "weekend-rides")
  : process.cwd();

function resolveRuntimePath(
  envValue: string | undefined,
  ...fallbackParts: string[]
): string {
  const fallbackPath = path.join(writableRoot, ...fallbackParts);

  if (!envValue) return fallbackPath;
  if (!isServerlessRuntime || path.isAbsolute(envValue)) return envValue;

  return path.join(writableRoot, envValue.replace(/^\.\/?/, ""));
}

export const config = {
  port: parseInt(process.env.PORT ?? "3000", 10),
  host: process.env.HOST ?? "0.0.0.0",
  dbPath: resolveRuntimePath(process.env.DB_PATH, "data", "app.db"),
  uploadDir: resolveRuntimePath(process.env.UPLOAD_DIR, "uploads"),
};
