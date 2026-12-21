import { initialTasks } from "../data/constants";
import { useLocalStorage } from "./useLocalStorage";
import { formatTimeRange } from "../utils/timeUtils";
import { getLocalDateString } from "../utils/dateUtils";

export function useTasks(todayString) {
  const [tasks, setTasks] = useLocalStorage("otwize-tasks", initialTasks);

  function addTask({ title, start, end, tag, deadline, repeat }) {
    setTasks((prev) => [
      ...prev,
      {
        id: Date.now(),
        title,
        time: formatTimeRange(start, end),
        tag,
        deadline,
        done: false,
        repeat,
      },
    ]);
  }

  function updateTask(id, changes) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, ...changes } : task))
    );
  }

  function toggleTask(id) {
    setTasks((prev) => {
      const target = prev.find((task) => task.id === id);
      if (!target) return prev;
      const next = prev.map((task) =>
        task.id === id
          ? { ...task, done: !task.done, doneAt: task.done ? null : todayString }
          : task
      );
      const days = { daily: 1, weekly: 7 }[target.repeat];
      if (target.done || !days) return next;

      // Tugas berulang: buat jadwal berikutnya, lewati tanggal yang sudah lampau
      const date = new Date(`${target.deadline || todayString}T12:00:00`);
      do date.setDate(date.getDate() + days);
      while (getLocalDateString(date) <= todayString);

      return [
        ...next.map((t) => (t.id === id ? { ...t, repeat: "none" } : t)),
        {
          ...target,
          id: Date.now(),
          deadline: getLocalDateString(date),
          done: false,
          doneAt: null,
          focusMinutes: 0,
          subtasks: (target.subtasks || []).map((s) => ({ ...s, done: false })),
        },
      ];
    });
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return { tasks, setTasks, addTask, updateTask, toggleTask, deleteTask };
}
