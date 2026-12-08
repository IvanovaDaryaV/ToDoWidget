import { Migration } from "./001_initial";

export const migration003: Migration = {
    version: 3,
    statements: [
        `CREATE TABLE IF NOT EXISTS app_metadata (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );`,
    ],
};
