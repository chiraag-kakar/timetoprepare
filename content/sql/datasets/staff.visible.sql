CREATE TABLE departments(id INTEGER PRIMARY KEY,name TEXT);
CREATE TABLE employees(id INTEGER PRIMARY KEY,name TEXT,salary INTEGER,department_id INTEGER,manager_id INTEGER);
INSERT INTO departments VALUES
  (1,'Engineering'),
  (2,'Sales'),
  (3,'Legal');
INSERT INTO employees VALUES
  (1,'Ann',200,1,NULL),
  (2,'Ben',150,1,1),
  (3,'Cem',150,1,1),
  (4,'Dia',120,1,2),
  (5,'Eli',90,2,1),
  (6,'Fay',80,2,5),
  (7,'Gus',100,2,5),
  (8,'Hal',70,NULL,6);
