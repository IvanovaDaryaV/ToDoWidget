import { Task } from "../models/Task";
import { DragEvent, KeyboardEvent, useState } from "react";

// отвечает за одну строку задачи

interface TaskItemProps {
    task: Task;
    orderNumber: number;
    onToggle: (id: number) => void;
    onDelete: (id: number) => void;
    onEdit: (id: number, newTitle: string) => Promise<boolean>;
    isDragging: boolean;
    isDragOver: boolean;
    onDragStart: () => void;
    onDragOver: (e: DragEvent<HTMLLIElement>) => void;
    onDrop: () => void;
    onDragEnd: () => void;
}

export function TaskItem({ 
    task, 
    orderNumber, 
    onToggle, 
    onDelete, 
    onEdit, 
    isDragging,
    isDragOver,
    onDragStart,
    onDragOver,
    onDrop,
    onDragEnd
}: TaskItemProps){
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

    const itemClassName = [
        "task-item",
        task.isCompleted ? "completed" : "",
        isDragging ? "dragging" : "",
        isDragOver ? "drag-over" : "",
    ]
        .filter(Boolean)
        .join(" ");

    return (<li className={itemClassName}
            draggable={!isEditing}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onDragEnd={onDragEnd}>
        <input 
            type="checkbox"
            className="task-checkbox"
            checked={task.isCompleted}
            onChange={() => onToggle(task.id)}
        />
        <span className="task-number">{orderNumber}.</span>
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