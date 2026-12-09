import { getDatabase } from "../database/database";
import { Task } from "../models/Task";

interface TaskRow{
    id: number;
    title: string;
    created_at: string;
    task_date: string;
    is_completed: number;
    completed_at: string | null;
}

function mapRowToTask(row: TaskRow): Task{
    return{
        id: row.id,
        title: row.title,
        createdAt: row.created_at,
        taskDate: row.task_date,
        isCompleted: row.is_completed === 1,
        completedAt: row.completed_at
    }
}

export async function getTasksByDate(taskDate: string): Promise<Task[]>{
    const db = await getDatabase();

    const rows = await db.select<TaskRow[]>(
        "SELECT id, title, created_at, task_date, is_completed, completed_at FROM tasks WHERE task_date = $1 ORDER BY is_completed ASC, sort_order ASC, id ASC",
        [taskDate]
    );
    
    return rows.map(mapRowToTask);
}

export async function createTask(title: string, taskDate: string): Promise<Task>{
    const db = await getDatabase();
    
    const createdAt = new Date().toISOString();
    const maxOrderRows = await db.select<{ max_order: number | null }[]>(
        "SELECT MAX(sort_order) AS max_order FROM tasks WHERE task_date = $1",
        [taskDate]
    );
    const nextOrder = (maxOrderRows[0]?.max_order ?? 0) + 1;

    const result = await db.execute("INSERT INTO tasks (title, created_at, task_date, is_completed, completed_at, sort_order) VALUES ($1, $2, $3, 0, NULL, $4)",
        [title, createdAt, taskDate, nextOrder]
    );

    const id = result.lastInsertId;
    if(id === undefined){
        throw new Error ("Failed to get inserted task ID");
    }

    return {
        id,
        title,
        createdAt,
        taskDate,
        isCompleted: false,
        completedAt: null
    }
}

export async function toggleTask(id: number, isCompleted: boolean, completedAt: string | null): Promise<void>{
    const db = await getDatabase();

    await db.execute("UPDATE tasks SET is_completed = $1, completed_at = $2 WHERE id = $3",
        [isCompleted ? 1 : 0, completedAt, id]
    );
}

export async function deleteTask(id: number): Promise<void>{
    const db = await getDatabase();

    // Collect the task and all its carried-over ancestors so deleting a carried
    // task does not cause carryOverIncompleteTasks to recreate it on next load.
    const idsToDelete: number[] = [];
    const visited = new Set<number>();
    let currentId: number | null = id;

    while (currentId !== null && !visited.has(currentId)) {
        visited.add(currentId);
        idsToDelete.push(currentId);

        const rows: { carried_from_task_id: number | null }[] = await db.select<{ carried_from_task_id: number | null }[]>(
            "SELECT carried_from_task_id FROM tasks WHERE id = $1",
            [currentId]
        );
        currentId = rows[0]?.carried_from_task_id ?? null;
    }

    const placeholders = idsToDelete.map((_, index) => `$${index + 1}`).join(", ");
    await db.execute(
        `DELETE FROM tasks WHERE id IN (${placeholders})`,
        idsToDelete
    );
}

export async function updateTaskTitle(id: number, title: string){
    const db = await getDatabase();

    await db.execute("UPDATE tasks SET title = $1 WHERE id = $2",
        [title, id]
    );
}

export async function updateTasksOrder(orderedIds: number[]): Promise<void> {
    const db = await getDatabase();

    for (let i = 0; i < orderedIds.length; i++) {
        await db.execute(
            "UPDATE tasks SET sort_order = $1 WHERE id = $2",
            [i + 1, orderedIds[i]]
        );
    }
}

let carryOverPromise: Promise<void> | null = null;

export async function carryOverIncompleteTasks(todayDate: string): Promise<void> {
    if (carryOverPromise) {
            return carryOverPromise;
        }

    carryOverPromise = (async () => {
        try {
            const db = await getDatabase();

            const tasksToCarry = await db.select<{ id: number; title: string }[]>(
                `SELECT id, title
                    FROM tasks
                    WHERE is_completed = 0
                    AND task_date < $1
                    AND id NOT IN (
                        SELECT carried_from_task_id
                        FROM tasks
                        WHERE carried_from_task_id IS NOT NULL
                    )
                    ORDER BY task_date ASC, sort_order ASC, id ASC`,
                [todayDate]
            );

            if (tasksToCarry.length === 0) {
                return;
            }

            const maxOrderRows = await db.select<{ max_order: number | null }[]>(
                "SELECT MAX(sort_order) AS max_order FROM tasks WHERE task_date = $1",
                [todayDate]
            );
            let nextSortOrder = (maxOrderRows[0]?.max_order ?? 0) + 1;
            const now = new Date().toISOString();

            for (const oldTask of tasksToCarry) {
                await db.execute(
                    `INSERT INTO tasks (title, created_at, task_date, is_completed, completed_at, sort_order,
                    carried_from_task_id)
                        VALUES ($1, $2, $3, 0, NULL, $4, $5)`,
                    [oldTask.title, now, todayDate, nextSortOrder, oldTask.id]
                );
                nextSortOrder += 1;
            }
        } finally {
            carryOverPromise = null;
        }
    })();

    return carryOverPromise;
}

const LAST_CLEANUP_MONTH_KEY = "last_cleanup_month";
let cleanupPromise: Promise<void> | null = null;

export async function cleanupOldTasksIfNeeded(todayDate: string): Promise<void> {
    if (cleanupPromise) {
        return cleanupPromise;
    }

    cleanupPromise = (async () => {
        try {
            const db = await getDatabase();
            const currentMonth = todayDate.slice(0, 7);
            const currentMonthStart = `${currentMonth}-01`;

            const metadataRows = await db.select<{ value: string }[]>(
                "SELECT value FROM app_metadata WHERE key = $1",
                [LAST_CLEANUP_MONTH_KEY]
            );

            if (metadataRows[0]?.value === currentMonth) {
                return;
            }

            const deleteResult = await db.execute(
                "DELETE FROM tasks WHERE task_date < $1",
                [currentMonthStart]
            );

            await db.execute(
                `INSERT INTO app_metadata (key, value)
                 VALUES ($1, $2)
                 ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
                [LAST_CLEANUP_MONTH_KEY, currentMonth]
            );

            if (deleteResult.rowsAffected > 0) {
                await db.execute("VACUUM");
            }
        } finally {
            cleanupPromise = null;
        }
    })();

    return cleanupPromise;
}