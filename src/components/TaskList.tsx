import { TaskItem } from "./TaskItem";
import { Task } from "../models/Task";
import { useState } from "react";

// отвечает за отображение всего списка или пустого состояния, когда задач нет

interface TaskListProps {
    tasks: Task[];
    onToggle: (id: number) => void;
    onDelete: (id: number) => void;
    onEdit: (id: number, newTitle: string) => Promise<boolean>;
    onReorder: (fromIndex: number, toIndex: number) => Promise<void>;
}

export function TaskList({ tasks, onToggle, onDelete, onEdit, onReorder }: TaskListProps){
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

    if (tasks.length === 0){
        return(<div className="empty-state">
            No tasks for today. Add one above!
            </div>
        );
    }
    else{
        return(
            <ul className="task-list">
                {tasks.map((task, index) => (
                    <TaskItem
                        key={task.id}
                        task={task}
                        orderNumber={index + 1}
                        onToggle={onToggle}
                        onDelete={onDelete}
                        onEdit={onEdit}
                        isDragging={draggedIndex === index}
                        isDragOver={dragOverIndex === index && draggedIndex !== index}
                        onDragStart={() => setDraggedIndex(index)}
                        onDragOver={(e) => {
                            e.preventDefault();
                            if (dragOverIndex !== index) {
                                setDragOverIndex(index);
                            }
                        }}
                        onDrop={() => {
                            if (draggedIndex !== null && draggedIndex !== index) {
                                void onReorder(draggedIndex, index);
                            }
                            setDraggedIndex(null);
                            setDragOverIndex(null);
                        }}
                        onDragEnd={() => {
                            setDraggedIndex(null);
                            setDragOverIndex(null);
                        }}
                    />
                ))}
            </ul>
        );
    }
}
