import "dotenv/config";
import path from "path";

const isVercel = process.env.VERCEL === "1";
const writableRoot = isVercel ? "/tmp/weekend-rides" : process.cwd();

export const config = {
  port: parseInt(process.env.PORT ?? "3000", 10),
  host: process.env.HOST ?? "0.0.0.0",
  dbPath: process.env.DB_PATH ?? path.join(writableRoot, "data", "app.db"),
  uploadDir: process.env.UPLOAD_DIR ?? path.join(writableRoot, "uploads"),
};
