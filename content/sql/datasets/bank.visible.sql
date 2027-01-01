CREATE TABLE accounts(id INTEGER PRIMARY KEY,owner TEXT);
CREATE TABLE movements(id INTEGER PRIMARY KEY,account_id INTEGER,day TEXT,amount INTEGER);
INSERT INTO accounts VALUES
  (1,'Ann'),
  (2,'Ben'),
  (3,'Cem');
INSERT INTO movements VALUES
  (1,1,'2026-01-01',100),
  (2,1,'2026-01-02',-30),
  (3,2,'2026-01-02',50),
  (4,1,'2026-01-02',-80),
  (5,2,'2026-01-05',-20),
  (6,1,'2026-01-09',40),
  (7,2,'2026-02-01',-10);
