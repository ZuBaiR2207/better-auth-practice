import "server-only";

import Database from "better-sqlite3";

export const database = new Database("./sqlite.db");
