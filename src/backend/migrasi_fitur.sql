-- HANYA untuk database lama. Database baru cukup schema.sql.
ALTER TABLE tasks
  ADD COLUMN focus_minutes INT NOT NULL DEFAULT 0,
  ADD COLUMN subtasks TEXT NULL,
  ADD COLUMN repeat_type VARCHAR(10) NOT NULL DEFAULT 'none';
