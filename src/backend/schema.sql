-- Jalankan di database yang sudah dibuat (namanya samakan dengan DB_NAME).
-- Lokal:  mysql -u root -p -e "CREATE DATABASE otwize CHARACTER SET utf8mb4"
--         mysql -u root -p otwize < schema.sql

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(200) NOT NULL,
  avatar MEDIUMTEXT,
  avatar_style VARCHAR(200) NULL,
  badges TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS tasks (
  user_id INT NOT NULL,
  id BIGINT NOT NULL,
  title VARCHAR(200) NOT NULL,
  time_range VARCHAR(40) NOT NULL,
  tag VARCHAR(30) NOT NULL,
  deadline DATE NULL,
  done TINYINT(1) NOT NULL DEFAULT 0,
  done_at DATE NULL,
  focus_minutes INT NOT NULL DEFAULT 0,
  subtasks TEXT NULL,
  repeat_type VARCHAR(10) NOT NULL DEFAULT 'none',
  PRIMARY KEY (user_id, id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS focus_logs (
  user_id INT NOT NULL,
  log_date DATE NOT NULL,
  minutes INT NOT NULL,
  PRIMARY KEY (user_id, log_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS agent_plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  goal VARCHAR(200) NOT NULL,
  source VARCHAR(20) NOT NULL DEFAULT 'node-api',
  plan_json LONGTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS agent_proposals (
  id VARCHAR(100) PRIMARY KEY,
  plan_id INT NULL,
  user_id INT NULL,
  tool VARCHAR(60) NOT NULL,
  label TEXT NOT NULL,
  reason TEXT NOT NULL,
  impact TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  decided_at VARCHAR(30) NULL,
  FOREIGN KEY (plan_id) REFERENCES agent_plans(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS agent_audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  proposal_id VARCHAR(100) NULL,
  decision VARCHAR(10) NULL,
  source VARCHAR(20) NOT NULL DEFAULT 'node-api',
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (proposal_id) REFERENCES agent_proposals(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
