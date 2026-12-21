import { useState } from "react";
import TaskCard from "../TaskCard";
import ProgressInsights from "../progress/ProgressInsights";
import { filterAndSortTasks } from "../../utils/taskUtils";
import { isInvalidRange } from "../../utils/timeUtils";

export default function TasksPage({ tasks, onAdd, taskHandlers, focusLog, unlocked }) {
  // Form tambah tugas
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [tag, setTag] = useState("Academic");
  const [deadline, setDeadline] = useState("");
  const [repeat, setRepeat] = useState("none");
  const [notice, setNotice] = useState("");

  // Pencarian & filter
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("deadline");

  const filteredTasks = filterAndSortTasks(tasks, { search, filter, sort });

  function handleSubmit(e) {
    e.preventDefault();
    setNotice("");

    if (!title.trim() || !deadline) return;

    if (isInvalidRange(start, end)) {
      setNotice("Jam selesai harus lebih besar dari jam mulai.");
      return;
    }

    onAdd({ title: title.trim(), start, end, tag, deadline, repeat });
    setRepeat("none");

    setTitle("");
    setStart("");
    setEnd("");
    setTag("Academic");
    setDeadline("");
  }

  return (
    <>
      <div className="page-intro">
        <h1>My Tasks</h1>
        <p>Tambah, cari, dan selesaikan tugasmu.</p>
      </div>

      <div className="tasks-layout">
      <div className="tasks-main">
      <section className="panel add-task-panel">
        <h3>+ Add a new task</h3>

        {notice && <div className="notice-message">{notice}</div>}

        <form className="task-form" onSubmit={handleSubmit}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Mau mengerjakan apa?"
            aria-label="Judul tugas"
            required
          />

          <div className="time-picker-group">
            <div>
              <label htmlFor="task-start">Jam Mulai</label>
              <input
                id="task-start"
                type="time"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="task-end">Jam Selesai</label>
              <input
                id="task-end"
                type="time"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </div>
          </div>

          <select
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            aria-label="Kategori"
          >
            <option>Academic</option>
            <option>Organization</option>
            <option>Personal</option>
          </select>

          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            aria-label="Deadline"
            required
          />

          <select value={repeat} onChange={(e) => setRepeat(e.target.value)} aria-label="Pengulangan">
              <option value="none">Tidak berulang</option>
              <option value="daily">Setiap hari</option>
              <option value="weekly">Setiap minggu</option>
            </select>

          <button className="primary-btn" type="submit">
            Add Task +
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-heading task-list-heading">
          <div>
            <h3>Task list ({filteredTasks.length})</h3>
          </div>
        </div>

        <div className="task-tools">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari tugas..."
            aria-label="Cari tugas"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter kategori"
          >
            <option>All</option>
            <option>Academic</option>
            <option>Organization</option>
            <option>Personal</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Urutkan"
          >
            <option value="deadline">Urutkan: Deadline</option>
            <option value="name">Urutkan: Nama</option>
            <option value="unfinished">Belum selesai dulu</option>
          </select>
        </div>

        {filteredTasks.length ? (
          filteredTasks.map((task) => (
            <TaskCard key={task.id} task={task} {...taskHandlers} />
          ))
        ) : (
          <div className="empty-state">
            <span>🗂️</span>
            <h3>Belum ada tugas di sini</h3>
            <p>Coba tambah tugas atau ubah filter pencarianmu.</p>
          </div>
        )}
      </section>
      </div>

      <aside className="tasks-side" aria-label="Progres belajar">
        <ProgressInsights
          tasks={tasks}
          focusLog={focusLog}
          unlocked={unlocked}
        />
      </aside>
      </div>
    </>
  );
}
