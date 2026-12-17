PRAGMA foreign_keys = ON;


DROP TABLE IF EXISTS stock_movements;
DROP TABLE IF EXISTS inventory;
DROP TABLE IF EXISTS ingestion_batches;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS branches;
DROP TABLE IF EXISTS zones;

CREATE TABLE zones (
    zone_id    INTEGER PRIMARY KEY,
    zone_code  TEXT NOT NULL UNIQUE,
    name       TEXT NOT NULL
);

CREATE TABLE branches (
    branch_id    INTEGER PRIMARY KEY,
    zone_id      INTEGER NOT NULL,
    branch_code  TEXT NOT NULL UNIQUE,
    name         TEXT NOT NULL,
    is_active    INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    FOREIGN KEY (zone_id) REFERENCES zones (zone_id) ON DELETE RESTRICT
);

CREATE TABLE products (
    product_id  INTEGER PRIMARY KEY,
    sku         TEXT NOT NULL UNIQUE,
    name        TEXT NOT NULL,
    category    TEXT NOT NULL,
    unit_cost   INTEGER NOT NULL CHECK (unit_cost >= 0)
);


CREATE TABLE inventory (
    branch_id      INTEGER NOT NULL,
    product_id     INTEGER NOT NULL,
    quantity       INTEGER NOT NULL CHECK (quantity >= 0),
    reorder_level  INTEGER NOT NULL DEFAULT 60 CHECK (reorder_level >= 0),
    updated_at     TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (branch_id, product_id),
    FOREIGN KEY (branch_id)  REFERENCES branches (branch_id)  ON DELETE RESTRICT,
    FOREIGN KEY (product_id) REFERENCES products (product_id) ON DELETE RESTRICT
);


CREATE TABLE ingestion_batches (
    batch_id      TEXT PRIMARY KEY,
    received_at   TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    update_count  INTEGER NOT NULL CHECK (update_count > 0),
    status        TEXT NOT NULL CHECK (status IN ('applied', 'rejected')),
    result_json   TEXT NOT NULL
);


CREATE TABLE stock_movements (
    movement_id     INTEGER PRIMARY KEY AUTOINCREMENT,
    batch_id        TEXT NOT NULL,
    branch_id       INTEGER NOT NULL,
    product_id      INTEGER NOT NULL,
    delta           INTEGER NOT NULL CHECK (delta <> 0),
    reason          TEXT NOT NULL CHECK (reason IN ('delivery', 'sale', 'adjustment', 'transfer', 'damage')),
    quantity_after  INTEGER NOT NULL CHECK (quantity_after >= 0),
    created_at      TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id)   REFERENCES ingestion_batches (batch_id) ON DELETE RESTRICT,
    FOREIGN KEY (branch_id)  REFERENCES branches (branch_id)         ON DELETE RESTRICT,
    FOREIGN KEY (product_id) REFERENCES products (product_id)        ON DELETE RESTRICT
);


CREATE INDEX idx_branches_zone         ON branches (zone_id);
CREATE INDEX idx_inventory_product     ON inventory (product_id);
CREATE INDEX idx_movements_branch_time ON stock_movements (branch_id, created_at);
CREATE INDEX idx_movements_batch       ON stock_movements (batch_id);