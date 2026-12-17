INSERT INTO zones (zone_id, zone_code, name) VALUES
    (1, 'ZN-NORTH',   'Northern Zone'),
    (2, 'ZN-CENTRAL', 'Central Zone'),
    (3, 'ZN-SOUTH',   'Southern Zone');

INSERT INTO branches (branch_id, zone_id, branch_code, name, is_active) VALUES
    (1, 1, 'NRT-01', 'North Hub A',   1),
    (2, 1, 'NRT-02', 'North Hub B',   1),
    (3, 2, 'CEN-01', 'Central Hub A', 1),
    (4, 2, 'CEN-02', 'Central Hub B', 1),
    (5, 3, 'STH-01', 'South Hub A',   1),
    (6, 3, 'STH-02', 'South Hub B',   1);

INSERT INTO products (product_id, sku, name, category, unit_cost) VALUES
    (1,  'SKU-1001', 'Packing Tape',     'Supplies',  45),
    (2,  'SKU-1002', 'Shipping Labels',  'Supplies',  30),
    (3,  'SKU-1003', 'Cardboard Box M',  'Packaging', 25),
    (4,  'SKU-1004', 'Cardboard Box L',  'Packaging', 40),
    (5,  'SKU-1005', 'Bubble Wrap Roll', 'Packaging', 150),
    (6,  'SKU-1006', 'Barcode Scanner',  'Equipment', 2200),
    (7,  'SKU-1007', 'Thermal Printer',  'Equipment', 6500),
    (8,  'SKU-1008', 'Pallet Wrap',      'Supplies',  320),
    (9,  'SKU-1009', 'Safety Gloves',    'Safety',    85),
    (10, 'SKU-1010', 'Hi-Vis Vest',      'Safety',    190);

INSERT INTO inventory (branch_id, product_id, quantity, reorder_level)
SELECT b.branch_id, p.product_id, 20 + ((b.branch_id * 37 + p.product_id * 91) % 180), 60
FROM branches AS b
CROSS JOIN products AS p;