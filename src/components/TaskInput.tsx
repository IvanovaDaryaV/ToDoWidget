import { useState, FormEvent } from "react";

interface TaskInputProps{
    onAdd: (title: string) => Promise<boolean>;
}

export function TaskInput({ onAdd }: TaskInputProps){
    const [text, setText] = useState("");

    // вызывает переданную извне функцию onAdd(text)
    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault(); // отмена стандартной перезагрузки страницы
        const added = await onAdd(text);
        if (added){
            setText("");    // очистка поля после успешного добавления
        }
    }

    // при каждом нажатии клавиши состояние text обновляется
    // при нажатии enter форма вызывает onSubmit
    return (
        <form className="task-input-form" onSubmit={handleSubmit}>
            <input 
                type="text"
                className="task-input"
                placeholder="Add a task and press Enter"
                value={text}
                onChange={(e) => setText(e.target.value)} 
                autoFocus
            />
        </form>
    );
}