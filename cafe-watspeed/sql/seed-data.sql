-- ============================================
-- Cafe WatSPEED - Seed Data
-- ============================================

-- 1. Users
INSERT INTO users (name, email, password) VALUES
    ('Test User', 'testUser@example.com', '$2b$10$EcbpsCEMWnum.rNF6juPxeVlM6UOQfP4ntlb0.hcmR.nd97GcUNEW'),
    ('Jane Smith', 'jane@example.com', '$2b$10$DYTA7Q2sbLkR7mREQQE1DuKigCqP0SHMANFPeR7.aMA8IYL6Uq/qy'),
    ('Bob Wilson', 'bob@example.com', '$2b$10$wH8SABLTINZc/cI9/KJRruute4YREcXTFqq3hF2Jbq6MKqr5hDpoK');

-- 2. Shops
INSERT INTO shops (name) VALUES
    ('Main Shop'),
    ('Second Shop');

-- 3. Tables for Main Shop (id=1): tables 1-3 seat 4, tables 4-6 seat 6
INSERT INTO tables (shop_id, capacity) VALUES
    (1, 4),
    (1, 4),
    (1, 4),
    (1, 6),
    (1, 6),
    (1, 6);

-- Tables for Second Shop (id=2): 10 tables, each seats 4
INSERT INTO tables (shop_id, capacity) VALUES
    (2, 4),
    (2, 4),
    (2, 4),
    (2, 4),
    (2, 4),
    (2, 4),
    (2, 4),
    (2, 4),
    (2, 4),
    (2, 4);

-- 4. Menu Items (3 types x 3 sizes = 9 items)
INSERT INTO menu_items (type, size, price) VALUES
    ('Regular',   'Small',  2.00),
    ('Regular',   'Medium', 3.00),
    ('Regular',   'Large',  4.00),
    ('Espresso',  'Small',  3.00),
    ('Espresso',  'Medium', 4.00),
    ('Espresso',  'Large',  5.00),
    ('Americano', 'Small',  3.00),
    ('Americano', 'Medium', 4.00),
    ('Americano', 'Large',  5.00);

-- 5. Orders
-- Shop 1 orders (ids 1-2)
INSERT INTO orders (pickup_time, status, shop_id) VALUES
    ('10:30', 'ORDERED',   1),
    ('11:00', 'PREPARING', 1);

-- Shop 2 orders (ids 3-7)
INSERT INTO orders (pickup_time, status, shop_id) VALUES
    ('09:00', 'READY',     2),
    ('11:30', 'ORDERED',   2),
    ('13:00', 'PREPARING', 2),
    ('14:15', 'READY',     2),
    ('15:00', 'CANCELLED', 2);

-- 6. Order Items
-- Shop 1 orders
INSERT INTO order_items (order_id, type, size, price) VALUES
    (1, 'Regular',   'Medium', 3.00),
    (1, 'Espresso',  'Large',  5.00),
    (2, 'Americano', 'Small',  3.00);

-- Shop 2 orders
INSERT INTO order_items (order_id, type, size, price) VALUES
    (3, 'Regular',   'Large',  4.00),
    (3, 'Espresso',  'Medium', 4.00),
    (4, 'Regular',   'Small',  2.00),
    (4, 'Americano', 'Large',  5.00),
    (4, 'Espresso',  'Small',  3.00),
    (5, 'Americano', 'Medium', 4.00),
    (5, 'Regular',   'Medium', 3.00),
    (6, 'Espresso',  'Large',  5.00),
    (7, 'Regular',   'Small',  2.00),
    (7, 'Americano', 'Small',  3.00);

-- 7. Reservations
INSERT INTO reservations (shop_id, table_id, customer_name, reservation_time, status) VALUES
    (1, 1, 'John Doe',    '2026-04-12T10:00:00.000Z', 'CONFIRMED'),
    (1, 4, 'Alice Brown', '2026-04-13T14:00:00.000Z', 'CONFIRMED'),
    (2, 3, 'Charlie Lee', '2026-04-14T09:30:00.000Z', 'CANCELLED');
