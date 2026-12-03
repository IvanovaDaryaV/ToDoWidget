import { Migration } from "./001_initial";
    
export const migration002: Migration = {
    version: 2,
    statements: [
    "ALTER TABLE tasks ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;",
    "UPDATE tasks SET sort_order = id WHERE sort_order = 0;",
    ],
};