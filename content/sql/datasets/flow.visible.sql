CREATE TABLE events(user_id INTEGER,step TEXT,at INTEGER);
CREATE TABLE stations(line TEXT,pos INTEGER,name TEXT);
CREATE TABLE meetings(id INTEGER PRIMARY KEY,start INTEGER,stop INTEGER);
INSERT INTO events VALUES
  (1,'view',1),
  (1,'cart',3),
  (1,'buy',9),
  (2,'view',2),
  (2,'view',4),
  (2,'cart',5),
  (3,'view',7),
  (4,'cart',8),
  (4,'view',9);
INSERT INTO meetings VALUES
  (1,540,600),
  (2,570,630),
  (3,600,660),
  (4,700,720),
  (5,575,590);
