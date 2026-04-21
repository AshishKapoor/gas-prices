import "dotenv/config";
import os from "os";
import path from "path";

function resolveRuntimePath(
  envVarName: string,
  ...fallbackParts: string[]
): string {
  const envValue = process.env[envVarName];

  if (envValue) {
    if (path.isAbsolute(envValue)) return envValue;
    // Relative path in env var — re-root it under /tmp
    return path.join(os.tmpdir(), "weekend-rides", envValue.replace(/^\.\/?/, ""));
  }

  // No env var: use /tmp in serverless environments, cwd elsewhere
  const isServerless =
    process.env.VERCEL === "1" ||
    !!process.env.VERCEL_ENV ||
    !!process.env.AWS_LAMBDA_FUNCTION_NAME ||
    !!process.env.LAMBDA_TASK_ROOT;

  const root = isServerless
    ? path.join(os.tmpdir(), "weekend-rides")
    : process.cwd();

  return path.join(root, ...fallbackParts);
}

export const config = {
  port: parseInt(process.env.PORT ?? "3000", 10),
  host: process.env.HOST ?? "0.0.0.0",
  get dbPath() {
    return resolveRuntimePath("DB_PATH", "data", "app.db");
  },
  get uploadDir() {
    return resolveRuntimePath("UPLOAD_DIR", "uploads");
  },
};
