CREATE TABLE accounts(id INTEGER PRIMARY KEY,owner TEXT);
CREATE TABLE movements(id INTEGER PRIMARY KEY,account_id INTEGER,day TEXT,amount INTEGER);
INSERT INTO accounts VALUES
  (1,'Ida'),
  (2,'Jon'),
  (3,'Kim'),
  (4,'Lea');
INSERT INTO movements VALUES
  (1,1,'2026-03-01',10),
  (2,1,'2026-03-01',-20),
  (3,1,'2026-03-01',15),
  (4,2,'2026-03-02',5),
  (5,2,'2026-03-02',5),
  (6,4,'2026-03-03',-1),
  (7,4,'2026-03-09',-1),
  (8,2,'2026-04-02',-10);
