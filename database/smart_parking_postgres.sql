-- PostgreSQL Database Schema and Seed Data for SmartPark

-- Create tables
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'petugas',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS local_residents (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    rfid_uid VARCHAR(255) UNIQUE NOT NULL,
    vehicle_plate VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS parking_slots (
    id SERIAL PRIMARY KEY,
    slot_number VARCHAR(255) UNIQUE NOT NULL,
    status BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS parking_logs (
    id SERIAL PRIMARY KEY,
    slot_id INTEGER REFERENCES parking_slots(id) ON DELETE CASCADE,
    resident_id INTEGER REFERENCES local_residents(id) ON DELETE SET NULL,
    rfid_uid VARCHAR(50),
    resident_type VARCHAR(20) NOT NULL,
    time_in TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    time_out TIMESTAMP,
    cost DECIMAL(10,2) DEFAULT 0.00,
    payment_status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    parking_log_id INTEGER REFERENCES parking_logs(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    barcode_token VARCHAR(255) UNIQUE,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Data: Users
INSERT INTO users (id, name, email, password, role) VALUES
(1, 'Admin Parkir', 'admin@parking.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
(2, 'Petugas 1', 'petugas@parking.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'petugas'),
(3, 'Petugas 2', 'petugas2@parking.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'petugas')
ON CONFLICT (id) DO NOTHING;

-- Reset sequence for users
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

-- Seed Data: Local Residents
INSERT INTO local_residents (id, name, rfid_uid, vehicle_plate) VALUES
(1, 'Budi Santoso', 'RFID001', 'L 1234 AB'),
(2, 'Siti Nurhaliza', 'RFID002', 'L 5678 CD'),
(3, 'Ahmad Rizki', 'RFID003', 'L 9012 EF'),
(4, 'Dewi Lestari', 'RFID004', 'L 3456 GH'),
(5, 'Rudi Hartono', 'RFID005', 'L 7890 IJ'),
(6, 'Linda Wijaya', 'RFID006', 'L 2345 KL'),
(7, 'Eko Prasetyo', 'RFID007', 'L 6789 MN'),
(8, 'Maya Kusuma', 'RFID008', 'L 0123 OP'),
(9, 'Cipta', 'A3CFF6E1', '12345'),
(10, 'Yahya', 'C3C70FE2', '123456')
ON CONFLICT (id) DO NOTHING;

-- Reset sequence for residents
SELECT setval('local_residents_id_seq', (SELECT MAX(id) FROM local_residents));

-- Seed Data: Parking Slots
INSERT INTO parking_slots (id, slot_number, status) VALUES
(1, 'A1', FALSE),
(2, 'A2', FALSE),
(3, 'A3', FALSE),
(4, 'A4', FALSE),
(5, 'A5', FALSE),
(6, 'B1', FALSE)
ON CONFLICT (id) DO NOTHING;

-- Reset sequence for slots
SELECT setval('parking_slots_id_seq', (SELECT MAX(id) FROM parking_slots));
