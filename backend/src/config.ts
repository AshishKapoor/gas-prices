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

export const config = {
  port: parseInt(process.env.PORT ?? "3000", 10),
  host: process.env.HOST ?? "0.0.0.0",
  dbPath: process.env.DB_PATH ?? path.join(writableRoot, "data", "app.db"),
  uploadDir: process.env.UPLOAD_DIR ?? path.join(writableRoot, "uploads"),
};
