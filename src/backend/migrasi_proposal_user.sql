-- HANYA untuk database lama. Database baru cukup schema.sql.
ALTER TABLE agent_proposals ADD COLUMN user_id INT NULL AFTER plan_id;
