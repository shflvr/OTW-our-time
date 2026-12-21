export default function EditTaskModal({ editingTask, setEditingTask, saveEditTask, editTitle, setEditTitle, editStart, setEditStart, editEnd, setEditEnd, editTag, setEditTag, editDeadline, setEditDeadline, editError, editRepeat, setEditRepeat }) {
  if (editingTask === null) return null;
  return (
          <div
            className="edit-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setEditingTask(null);
              }
            }}
          >
            <form className="edit-modal" onSubmit={saveEditTask}>
              <div className="edit-modal-heading">
                <div>
                  <span className="eyebrow">UPDATE YOUR PLAN</span>
                  <h2>Edit Task ✏️</h2>
                  <p>Ubah detail tugasmu di sini.</p>
                </div>

                <button
                  type="button"
                  className="close-edit-btn"
                  onClick={() => setEditingTask(null)}
                >
                  ×
                </button>
              </div>

              {editError && <div className="notice-message">{editError}</div>}

              <label>Nama tugas</label>
              <input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
              />

              <div className="edit-time-grid">
                <div>
                  <label>Jam mulai</label>
                  <input
                    type="time"
                    value={editStart}
                    onChange={(e) => setEditStart(e.target.value)}
                  />
                </div>

                <div>
                  <label>Jam selesai</label>
                  <input
                    type="time"
                    value={editEnd}
                    onChange={(e) => setEditEnd(e.target.value)}
                  />
                </div>
              </div>

              <label>Kategori</label>
              <select
                value={editTag}
                onChange={(e) => setEditTag(e.target.value)}
              >
                <option>Academic</option>
                <option>Organization</option>
                <option>Personal</option>
              </select>

              <label>Deadline</label>
              <input
                type="date"
                value={editDeadline}
                onChange={(e) => setEditDeadline(e.target.value)}
                required
              />

              <label>Pengulangan</label>
              <select value={editRepeat} onChange={(e) => setEditRepeat(e.target.value)} aria-label="Pengulangan">
              <option value="none">Tidak berulang</option>
              <option value="daily">Setiap hari</option>
              <option value="weekly">Setiap minggu</option>
            </select>

              <div className="edit-actions">
                <button
                  type="button"
                  className="cancel-edit-btn"
                  onClick={() => setEditingTask(null)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-btn">
                  Save Changes
                </button>
              </div>
            </form>
          </div>

  );
}
