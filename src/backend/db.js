import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, "otwize.db");
const schemaPath = path.join(__dirname, "schema.sql");

export const db = new DatabaseSync(dbPath);

db.exec("PRAGMA foreign_keys = ON;");
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA busy_timeout = 5000;");

if (fs.existsSync(schemaPath)) {
  const schemaSql = fs.readFileSync(schemaPath, "utf8").trim();
  if (schemaSql) {
    try {
      db.exec(schemaSql);
    } catch (err) {
      console.error("[db] Gagal menerapkan schema.sql:", err);
      throw err;
    }
  }
}

export function closeDb() {
  try {
    db.close();
  } catch {
    // Abaikan jika sudah tertutup
  }
}