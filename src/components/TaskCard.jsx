import { getDeadlineStatus } from "../utils/taskUtils";

export default function TaskCard({ task, onToggle, onEdit, onDelete, onFocus, onSubtasks }) {
  const subtasks = task.subtasks || [];
  const doneCount = subtasks.filter((s) => s.done).length;

  function addSubtask(e) {
    e.preventDefault();
    const text = e.target.text.value.trim();
    if (!text) return;
    onSubtasks(task.id, [...subtasks, { id: Date.now(), text, done: false }]);
    e.target.reset();
  }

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
          {!task.done && (
            <button className="edit-btn" onClick={() => onFocus(task)}>
              ▶ Fokus
            </button>
          )}
          {task.focusMinutes > 0 && <small> {task.focusMinutes} menit fokus</small>}
          {task.repeat && task.repeat !== "none" && (
            <small> · 🔁 {task.repeat === "daily" ? "Harian" : "Mingguan"}</small>
          )}
        </div>

        <details>
          <summary>
            Subtugas {subtasks.length > 0 && `(${doneCount}/${subtasks.length})`}
          </summary>
          {subtasks.map((s) => (
            <div key={s.id}>
              <label>
                <input
                  type="checkbox"
                  checked={s.done}
                  onChange={() =>
                    onSubtasks(task.id, subtasks.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)))
                  }
                />{" "}
                {s.text}
              </label>
              <button
                className="edit-btn"
                aria-label={`Hapus subtugas ${s.text}`}
                onClick={() => onSubtasks(task.id, subtasks.filter((x) => x.id !== s.id))}
              >
                ×
              </button>
            </div>
          ))}
          <form onSubmit={addSubtask}>
            <input name="text" maxLength="100" placeholder="Tambah subtugas, lalu Enter" />
          </form>
        </details>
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
