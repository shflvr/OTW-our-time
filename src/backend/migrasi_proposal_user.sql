USE otwize;
ALTER TABLE agent_proposals ADD COLUMN user_id INT NULL AFTER plan_id;
