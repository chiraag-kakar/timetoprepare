CREATE TABLE departments(id INTEGER PRIMARY KEY,name TEXT);
CREATE TABLE employees(id INTEGER PRIMARY KEY,name TEXT,salary INTEGER,department_id INTEGER,manager_id INTEGER);
INSERT INTO departments VALUES
  (1,'Research'),
  (2,'Support'),
  (3,'Design');
INSERT INTO employees VALUES
  (1,'Ida',100,1,NULL),
  (2,'Jon',100,1,1),
  (3,'Kim',100,1,2),
  (4,'Lea',90,1,3),
  (5,'Max',80,1,4),
  (6,'Ned',50,2,1),
  (7,'Ola',55,2,6);
