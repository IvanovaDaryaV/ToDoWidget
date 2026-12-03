import { Header } from "./components/Header";
import { TaskInput } from "./components/TaskInput";
import { TaskList } from "./components/TaskList";
import { useTasks } from "./hooks/useTasks";
import "./App.css";

function App() {
  const { tasks, isLoading, error, addTask, toggleTask, deleteTask, updateTaskTitle, reorderTasks } = useTasks();

  return (
    <main className="app-container">
      <Header />
      <TaskInput onAdd={addTask} />
      {error && <p className="error-message">{error}</p>}
      {isLoading ? (
        <p className="loading-message">Loading tasks...</p>
      ) : (
        <TaskList
          tasks={tasks}
          onToggle={toggleTask}
          onDelete={deleteTask}
          onEdit={updateTaskTitle}
          onReorder={reorderTasks}
        />
      )}
    </main>
  );
}

export default App;
