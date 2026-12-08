import { useEffect, useState, useRef } from "react";
import { Task } from "../models/Task";
import { getTasksByDate, 
    createTask, 
    toggleTask as toggleTaskInDb, 
    deleteTask as deleteTaskFromDb,
    updateTaskTitle as updateTaskTitleFromDb, 
    updateTasksOrder as updateTasksOrderInDb,
    carryOverIncompleteTasks,
    cleanupOldTasksIfNeeded,
} from "../services/taskService";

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
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const currentDateRef = useRef<string>(getLocalDateString());

    const reorderTasks = async (fromIndex: number, toIndex: number): Promise<void> => {
        if (
            fromIndex === toIndex ||
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= tasks.length ||
            toIndex >= tasks.length
        ) {
            return;
        }
    
        const previousTasks = tasks;
        const updatedTasks = [...tasks];
        const [movedTask] = updatedTasks.splice(fromIndex, 1);
        updatedTasks.splice(toIndex, 0, movedTask);
    
        setTasks(updatedTasks);
    
        try {
            setError(null);
            await updateTasksOrderInDb(updatedTasks.map((t) => t.id));
        } catch (err) {
            console.error("Failed to reorder tasks:", err);
            setError("Failed to reorder tasks");
            setTasks(previousTasks);
        }
    };

    useEffect(() => {
        let isCancelled = false;

        async function loadTasks(){
            try{
                setError(null);
                const today = getLocalDateString();
                currentDateRef.current = today;
                await carryOverIncompleteTasks(today);
                await cleanupOldTasksIfNeeded(today);
                const loaded = await getTasksByDate(getLocalDateString());
                if (!isCancelled){
                    setTasks(loaded);
                }
            }
            catch(err){
                console.error("Failed to load tasks: ", err);
                if (!isCancelled){
                    setError("Failed to load tasks");
                }
            }
            finally{
                if (!isCancelled){
                    setIsLoading(false);
                }
            }
        }

        function checkDayChange() {
            const today = getLocalDateString();
            if (today !== currentDateRef.current) {
                void loadTasks();
            }
        }

        void loadTasks();

        window.addEventListener("focus", checkDayChange);
        const intervalId = window.setInterval(checkDayChange, 60_000);
        
        return () => {
            isCancelled = true;
            window.removeEventListener("focus", checkDayChange);
            window.clearInterval(intervalId);
        };
    }, [])

    const addTask = async (title: string): Promise<boolean> => {
        const trimmed = title.trim();
        if (!trimmed){
            return false;
        }

        try{
            setError(null);
            const newTask = await createTask(trimmed, getLocalDateString());
            setTasks((prev) => [
                    ...prev.filter((task) => !task.isCompleted),
                    newTask,
                    ...prev.filter((task) => task.isCompleted),
                ]);
            return true;
        }
        catch(err){
            console.error("Failed to add tasks: ", err);
            setError("Failed to add task");
            return false;
        }
    }

    const toggleTask = async (id: number): Promise<void> => {
        const target = tasks.find((t) => t.id === id);
        if(!target){
            return;
        }

        const nextCompleted = !target.isCompleted;
        const nextCompletedAt = nextCompleted ? new Date().toISOString() : null;

        try{
            setError(null);
            await toggleTaskInDb(id, nextCompleted, nextCompletedAt);
            setTasks((prev) => {
                const updatedTask: Task = {
                        ...target,
                        isCompleted: nextCompleted,
                        completedAt: nextCompletedAt,
                    };
                    const withoutTarget = prev.filter((task) => task.id !== id);

                    if (nextCompleted) {
                        return [...withoutTarget, updatedTask];
                    }

                    return [
                        ...withoutTarget.filter((task) => !task.isCompleted),
                        updatedTask,
                        ...withoutTarget.filter((task) => task.isCompleted),
                    ];
            });
        }
        catch(err){
            setError("Failed to update task");
        }
    };

    const deleteTask = async (id: number): Promise<void> => {
        try{
            setError(null);
            await deleteTaskFromDb(id);
            setTasks((prev) => prev.filter((task) => task.id !== id));
        }
        catch(err){
            console.error("Failed to delete task: ", err);
            setError("failed to delete task");
        }
    };

    const updateTaskTitle = async (id: number, newTitle: string): Promise<boolean> => {
        const trimmed = newTitle.trim();
        if (!trimmed){
            return false;
        }
        
        const target = tasks.find((t) => t.id === id);
        if (!target) {
        return false;
        }
        if (target.title === trimmed) {
            return true;
        }

        try{
            setError(null);
            await updateTaskTitleFromDb(id, trimmed);
            setTasks((prev) =>
                prev.map((task) =>
                    task.id === id ? { ...task, title: trimmed, } : task
                )
            );
            return true;
        }
        catch(err){
            console.error("Failed to update task title: ", err);
            setError("failed to update task title");
            return false;
        }
    }

    return {
        tasks,
        isLoading,
        error,
        addTask,
        toggleTask,
        deleteTask,
        updateTaskTitle,
        reorderTasks,
    };
}