import { useState } from "react";
import { Task } from "../models/Task";

function getLocalDateString(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// (Кастомный) хук - функция, всегда начинается с "use". Использует встроенные хуки (useState...)
// Дает компоненту доступ к внутренним механизмам React: памяти (состоянию), жизненному циклу и т.д.
// Цель - не смешивать бизнес-логику с версткой.
export function useTasks(){
    const [tasks, setTasks] = useState<Task[]>([]);

    const addTask = (title: string): boolean => {
        const trimmed = title.trim();
        if (!trimmed){
            return false;
        }

        const newTask: Task = {
            id: Date.now(),
            title: trimmed,
            createdAt: new Date().toISOString(),
            taskDate: getLocalDateString(),
            isCompleted: false,
            completedAt: null,
        };

        setTasks((prev) => [...prev, newTask]);
        return true;
    }

    const toggleTask = (id: number): void => {
        setTasks((prev) =>
            prev.map((task) =>
                task.id === id
                    ? {
                        ...task,
                        isCompleted: !task.isCompleted,
                        completedAt: !task.isCompleted ? new Date().toISOString() : null,
                    }
                : task
            )
        );
    };

    const deleteTask = (id: number): void => {
        setTasks((prev) => prev.filter((task) => task.id !== id))
    };

    return {
        tasks,
        addTask,
        toggleTask,
        deleteTask,
    };
}