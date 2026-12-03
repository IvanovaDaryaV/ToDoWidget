import Database from "@tauri-apps/plugin-sql";
import { migration001 } from "./migrations/001_initial";

const migrations = [migration001];

// кэширует Promise инициализации, аналог Lazy<Task<Database>> в C#
let dbPromise: Promise<Database> | null = null;

async function initDatabase(): Promise<Database>{
    // открывает бд
    const db = await Database.load("sqlite:little-tasks.db");

    // создает таблицу 
    await db.execute("create table if not exists schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)");

    // запрашивает уже примененные версии
    const appliedRows = await db.select<{ version: number }[]>(
        "SELECT version FROM schema_migrations"
    );
    const appliedVersions = new Set(appliedRows.map((row) => row.version));

    for (const migration of migrations){
        if (appliedVersions.has(migration.version)){
            continue;
        }
        else{
            const statements = migration.statements;
            for (const statement of statements){
                await db.execute(statement);
            }
            await db.execute("INSERT INTO schema_migrations (version, applied_at) VALUES ($1, $2)", 
                [migration.version, new Date().toISOString()]);
        }
    }

    return db;
}

// кэширует dbPromise
export function getDatabase() : Promise<Database> {
    if (!dbPromise){
        dbPromise = initDatabase().catch((error) => {
            dbPromise = null;
            throw error;
        });
    }
    return dbPromise;
}