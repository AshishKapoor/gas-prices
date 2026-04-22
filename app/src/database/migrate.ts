import fs from "fs";
import path from "path";
import { getDb } from "./client";

function resolveMigrationsDir(): string {
  const candidates = [
    path.join(__dirname, "migrations"),
    path.resolve(__dirname, "..", "..", "src", "database", "migrations"),
    path.resolve(process.cwd(), "backend", "src", "database", "migrations"),
    path.resolve(process.cwd(), "src", "database", "migrations"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }

  throw new Error("Could not locate database migrations directory");
}

export function runMigrations(): void {
  const db = getDb();
  const migrationsDir = resolveMigrationsDir();

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf-8");
    db.exec(sql);
    console.log(`[migrate] ran: ${file}`);
  }
}
