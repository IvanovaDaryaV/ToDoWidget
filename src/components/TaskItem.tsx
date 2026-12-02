import { Task } from "../models/Task";

// отвечает за одну строку задачи

interface TaskItemProps {
    task: Task;
    onToggle: (id: number) => void;
    onDelete: (id: number) => void;
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps){
    return (<li className={task.isCompleted ? "task-item completed" : "task-item"}>
        <input 
            type="checkbox"
            className="task-checkbox"
            checked={task.isCompleted}
            onChange={() => onToggle(task.id)}
        />
        <span className="task-title">{task.title}</span>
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