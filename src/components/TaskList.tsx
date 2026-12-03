import { TaskItem } from "./TaskItem";
import { Task } from "../models/Task";

// отвечает за отображение всего списка или пустого состояния, когда задач нет

interface TaskListProps {
    tasks: Task[];
    onToggle: (id: number) => void;
    onDelete: (id: number) => void;
    onEdit: (id: number, newTitle: string) => Promise<boolean>;
}

export function TaskList({ tasks, onToggle, onDelete, onEdit }: TaskListProps){
    if (tasks.length === 0){
        return(<div className="empty-state">
            No tasks for today. Add one above!
            </div>
        );
    }
    else{
        return(
            <ul className="task-list">
                {tasks.map((task => (
                    <TaskItem
                        key={task.id}
                        task={task}
                        onToggle={onToggle}
                        onDelete={onDelete}
                        onEdit={onEdit}
                    />
                )))}
            </ul>
        );
    }
}
