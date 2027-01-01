CREATE TABLE events(user_id INTEGER,step TEXT,at INTEGER);
CREATE TABLE stations(line TEXT,pos INTEGER,name TEXT);
CREATE TABLE meetings(id INTEGER PRIMARY KEY,start INTEGER,stop INTEGER);
INSERT INTO events VALUES
  (1,'view',5),
  (1,'buy',6),
  (2,'cart',1),
  (2,'view',2),
  (2,'cart',3),
  (2,'buy',2),
  (3,'view',1),
  (3,'cart',2),
  (3,'buy',3),
  (3,'buy',8),
  (5,'buy',1);
INSERT INTO meetings VALUES
  (1,60,120),
  (2,120,180),
  (3,180,200),
  (4,300,400),
  (5,310,320),
  (6,315,330),
  (7,300,301),
  (8,320,325);
