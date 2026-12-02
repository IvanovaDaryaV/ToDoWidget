import { Header } from "./components/Header";
import { TaskInput } from "./components/TaskInput";
import { TaskList } from "./components/TaskList";
import { useTasks } from "./hooks/useTasks";
import "./App.css";

function App() {
  const { tasks, addTask, toggleTask, deleteTask } = useTasks();

  return (
    <main className="app-container">
      <Header />
      <TaskInput onAdd={addTask} />
      <TaskList 
        tasks={tasks}
        onToggle={toggleTask}
        onDelete={deleteTask}
      />
    </main>
  );
}

export default App;
