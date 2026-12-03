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

    const rows = await db.select<TaskRow[]>("SELECT id, title, created_at, task_date, is_completed, completed_at FROM tasks WHERE task_date = $1 ORDER BY id ASC",
        [taskDate]
    );
    
    return rows.map(mapRowToTask);
}

export async function createTask(title: string, taskDate: string): Promise<Task>{
    const db = await getDatabase();
    
    const createdAt = new Date().toISOString();
    
    const result = await db.execute("INSERT INTO tasks (title, created_at, task_date, is_completed, completed_at) VALUES ($1, $2, $3, 0, NULL)", 
        [title, createdAt, taskDate]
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

    await db.execute("DELETE FROM tasks WHERE id = $1",
        [id]
    );
}

export async function updateTaskTitle(id: number, title: string){
    const db = await getDatabase();

    await db.execute("UPDATE tasks SET title = $1 WHERE id = $2",
        [title, id]
    );
}