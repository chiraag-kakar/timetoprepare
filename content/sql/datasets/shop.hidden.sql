CREATE TABLE customers(id INTEGER PRIMARY KEY,name TEXT,city TEXT);
CREATE TABLE products(id INTEGER PRIMARY KEY,name TEXT,category TEXT,price INTEGER);
CREATE TABLE orders(id INTEGER PRIMARY KEY,customer_id INTEGER,day TEXT,status TEXT);
CREATE TABLE order_items(order_id INTEGER,product_id INTEGER,qty INTEGER,PRIMARY KEY(order_id,product_id));
INSERT INTO customers VALUES
  (1,'Ann','Oslo'),
  (2,'Ben','Oslo'),
  (3,'Ann','Rome'),
  (4,'Dia','Rome'),
  (5,'Eli',NULL),
  (6,'Fay','Lima');
INSERT INTO products VALUES
  (1,'Cup','home',5),
  (2,'Map','media',5),
  (3,'Chair','home',90),
  (4,'Sofa','home',90),
  (5,'Ink','office',9),
  (6,'Tape','office',4),
  (7,'Song','media',1);
INSERT INTO orders VALUES
  (1,1,'2026-01-31','paid'),
  (2,2,'2026-01-31','paid'),
  (3,3,'2026-02-28','paid'),
  (4,1,'2026-02-01','paid'),
  (5,4,'2026-02-03','cancelled'),
  (6,2,'2026-04-04','paid'),
  (7,1,'2026-04-05','open'),
  (8,1,'2026-04-06','paid'),
  (9,3,'2026-02-28','paid');
INSERT INTO order_items VALUES
  (1,1,4),
  (2,2,4),
  (3,3,1),
  (4,4,1),
  (5,3,7),
  (6,1,1),
  (6,2,1),
  (7,5,10),
  (8,5,2),
  (9,1,3);
