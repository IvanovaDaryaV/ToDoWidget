import { Task } from "../models/Task";
import { KeyboardEvent, useState } from "react";

// отвечает за одну строку задачи

interface TaskItemProps {
    task: Task;
    onToggle: (id: number) => void;
    onDelete: (id: number) => void;
    onEdit: (id: number, newTitle: string) => Promise<boolean>;
}

export function TaskItem({ task, onToggle, onDelete, onEdit }: TaskItemProps){
    const [isEditing, setIsEditing] = useState(false);
    const [draftTitle, setDraftTitle] = useState(task.title);

    const startEditing = () => {
        setDraftTitle(task.title);
        setIsEditing(true);
    };

    const handleSave = async () => {
        const trimmed = draftTitle.trim();
        if (!trimmed) {
            setDraftTitle(task.title);
            setIsEditing(false);
            return;
        }

        const ok = await onEdit(task.id, trimmed);
        if (ok) {
            setIsEditing(false);
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            void handleSave();
        } else if (e.key === "Escape") {
            setDraftTitle(task.title);
            setIsEditing(false);
        }
    };

    return (<li className={task.isCompleted ? "task-item completed" : "task-item"}>
        <input 
            type="checkbox"
            className="task-checkbox"
            checked={task.isCompleted}
            onChange={() => onToggle(task.id)}
        />
        {isEditing ? (
            <input
                type="text"
                className="task-edit-input"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                onBlur={() => void handleSave()}
                onKeyDown={handleKeyDown}
                autoFocus
            />
            ) : (
            <span
                className="task-title"
                onDoubleClick={startEditing}
                title="Double click to edit"
            >
                {task.title}
            </span>
        )}
        <button
            type="button"
            className="delete-button"
            onClick={() => onDelete(task.id)}
            aria-label="Delete task"
        >
            x
        </button>
    </li>);
};