export interface Migration{
    version: number;
    statements: string[];
}

export const migration001: Migration = {
    version: 1,
    statements:  [
    `CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        created_at TEXT NOT NULL,
        task_date TEXT NOT NULL,
        is_completed INTEGER NOT NULL DEFAULT 0,
        completed_at TEXT,
        carried_from_task_id INTEGER
    );`,
    `CREATE INDEX IF NOT EXISTS idx_tasks_task_date ON tasks(task_date);`
    ]
}