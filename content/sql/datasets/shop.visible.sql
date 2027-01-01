CREATE TABLE customers(id INTEGER PRIMARY KEY,name TEXT,city TEXT);
CREATE TABLE products(id INTEGER PRIMARY KEY,name TEXT,category TEXT,price INTEGER);
CREATE TABLE orders(id INTEGER PRIMARY KEY,customer_id INTEGER,day TEXT,status TEXT);
CREATE TABLE order_items(order_id INTEGER,product_id INTEGER,qty INTEGER,PRIMARY KEY(order_id,product_id));
INSERT INTO customers VALUES
  (1,'Ann','Berlin'),
  (2,'Ben','Rome'),
  (3,'Cem','Berlin'),
  (4,'Dia','Paris'),
  (5,'Eli',NULL);
INSERT INTO products VALUES
  (1,'Pen','office',2),
  (2,'Book','media',20),
  (3,'Lamp','home',35),
  (4,'Desk','home',150),
  (5,'Film','media',20),
  (6,'Glue','office',3);
INSERT INTO orders VALUES
  (1,1,'2026-01-05','paid'),
  (2,1,'2026-01-20','paid'),
  (3,2,'2026-02-02','paid'),
  (4,3,'2026-02-10','cancelled'),
  (5,2,'2026-03-01','open'),
  (6,1,'2026-03-15','paid'),
  (7,3,'2026-03-20','paid'),
  (8,5,'2026-03-21','paid');
INSERT INTO order_items VALUES
  (1,1,10),
  (1,2,1),
  (2,3,1),
  (3,2,2),
  (3,1,5),
  (4,4,1),
  (5,3,2),
  (6,4,1),
  (6,1,3),
  (7,5,1),
  (7,2,1),
  (8,1,1);
