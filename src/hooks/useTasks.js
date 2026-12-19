import { initialTasks } from "../data/constants";
import { useLocalStorage } from "./useLocalStorage";
import { formatTimeRange } from "../utils/timeUtils";

export function useTasks(todayString) {
  const [tasks, setTasks] = useLocalStorage("otwize-tasks", initialTasks);

  function addTask({ title, start, end, tag, deadline }) {
    setTasks((prev) => [
      ...prev,
      {
        id: Date.now(),
        title,
        time: formatTimeRange(start, end),
        tag,
        deadline,
        done: false,
      },
    ]);
  }

  function updateTask(id, changes) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, ...changes } : task))
    );
  }

  function toggleTask(id) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, done: !task.done, doneAt: task.done ? null : todayString }
          : task
      )
    );
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return { tasks, setTasks, addTask, updateTask, toggleTask, deleteTask };
}
