USE otwize;
ALTER TABLE users
  ADD COLUMN avatar_style VARCHAR(200) NULL,
  ADD COLUMN badges TEXT NULL;
