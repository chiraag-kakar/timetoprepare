CREATE TABLE logins(user_id INTEGER,day TEXT);
CREATE TABLE users(id INTEGER PRIMARY KEY,name TEXT,joined TEXT);
INSERT INTO users VALUES
  (1,'Ann','2026-01-01'),
  (2,'Ben','2026-01-01'),
  (3,'Cem','2026-01-03'),
  (4,'Dia','2026-02-01');
INSERT INTO logins VALUES
  (1,'2026-01-01'),
  (1,'2026-01-02'),
  (1,'2026-01-02'),
  (1,'2026-01-03'),
  (1,'2026-01-08'),
  (2,'2026-01-01'),
  (2,'2026-01-03'),
  (2,'2026-01-04'),
  (3,'2026-01-03'),
  (3,'2026-01-10'),
  (3,'2026-02-02');
