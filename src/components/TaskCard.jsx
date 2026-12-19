import { getDeadlineStatus } from "../utils/taskUtils";

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const deadlineStatus = getDeadlineStatus(task.deadline);

  return (
    <div className={`task-card ${task.done ? "task-done" : ""}`}>
      <label className="task-check">
        <input
          type="checkbox"
          checked={task.done}
          onChange={() => onToggle(task.id)}
        />
        <span className="custom-check"></span>
      </label>

      <div className="task-info">
        <h4>{task.title}</h4>
        <p>
          {task.time} · {task.deadline}
        </p>

        <span
          className={`deadline-status ${deadlineStatus
            .toLowerCase()
            .replaceAll(" ", "-")}`}
        >
          {deadlineStatus}
        </span>

        <div>
          <button className="edit-btn" onClick={() => onEdit(task)}>
            ✏️ Edit
          </button>
        </div>
      </div>

      <span className={`tag tag-${task.tag.toLowerCase()}`}>{task.tag}</span>

      <button
        className="delete-btn"
        onClick={() => onDelete(task.id)}
        title="Hapus tugas"
        aria-label={`Hapus tugas ${task.title}`}
      >
        ×
      </button>
    </div>
  );
}
