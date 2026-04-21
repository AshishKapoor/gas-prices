import "dotenv/config";
import path from "path";

// VERCEL=1 is a build-time env var; VERCEL_ENV is available at Lambda runtime too
const isVercel = process.env.VERCEL === "1" || !!process.env.VERCEL_ENV;
const writableRoot = isVercel ? "/tmp/weekend-rides" : process.cwd();

export const config = {
  port: parseInt(process.env.PORT ?? "3000", 10),
  host: process.env.HOST ?? "0.0.0.0",
  dbPath: process.env.DB_PATH ?? path.join(writableRoot, "data", "app.db"),
  uploadDir: process.env.UPLOAD_DIR ?? path.join(writableRoot, "uploads"),
};
