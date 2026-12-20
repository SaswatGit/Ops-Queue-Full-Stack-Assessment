
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

import { createTablesSQL } from "./schema";
import { seedDatabase } from "./seed";

const dbDirectory = path.join(process.cwd(), "data");

if (!fs.existsSync(dbDirectory)) {
  fs.mkdirSync(dbDirectory, { recursive: true });
}

const dbPath = path.join(dbDirectory, "ops-queue.db");

const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(createTablesSQL);

seedDatabase(db);

export default db;
