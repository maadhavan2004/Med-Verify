-- ============================================
-- Counterfeit Medicine Detection - DB Schema
-- ============================================

-- 1. Manufacturers
-- Stores companies allowed to register batches
CREATE TABLE manufacturers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    license_no VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255),           -- nullable for now, add auth later
    created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Batches
-- One manufacturer can create many batches of a medicine
CREATE TABLE batches (
    id SERIAL PRIMARY KEY,
    manufacturer_id INT NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
    medicine_name VARCHAR(150) NOT NULL,
    batch_no VARCHAR(50) NOT NULL,
    mfg_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (manufacturer_id, batch_no)
);

-- 3. Medicines
-- Each individual unit/strip gets its own unique QR code
CREATE TABLE medicines (
    id SERIAL PRIMARY KEY,
    batch_id INT NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
    qr_code VARCHAR(64) UNIQUE NOT NULL,   -- unique code embedded in QR
    created_at TIMESTAMP DEFAULT NOW()
);

-- 4. Scans
-- Every time a QR code is scanned, we log it here
CREATE TABLE scans (
    id SERIAL PRIMARY KEY,
    medicine_id INT NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
    location VARCHAR(150),                 -- city/lat-long from scan device
    ip_address VARCHAR(45),
    scanned_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Indexes (speed up lookups during scan checks)
-- ============================================
CREATE INDEX idx_medicines_qr_code ON medicines(qr_code);
CREATE INDEX idx_scans_medicine_id ON scans(medicine_id);
CREATE INDEX idx_batches_manufacturer_id ON batches(manufacturer_id);

-- ============================================
-- Sample seed data (for local testing)
-- ============================================
INSERT INTO manufacturers (name, license_no, email)
VALUES ('HealPharma Ltd', 'LIC-2026-001', 'contact@healpharma.com');

INSERT INTO batches (manufacturer_id, medicine_name, batch_no, mfg_date, expiry_date)
VALUES (1, 'Paracetamol 500mg', 'BATCH-A123', '2026-01-10', '2028-01-10');

INSERT INTO medicines (batch_id, qr_code)
VALUES (1, 'QR-9f8e7d6c5b4a3210');
