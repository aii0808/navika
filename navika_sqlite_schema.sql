-- ==============================================================================
-- NAVIKA MICRO-ERP & POS DATABASE SCHEMA (SQLITE 3 STANDARD)
-- Sistem Manajemen Usaha & Point of Sale Terbuka (Navigasi • Niaga • Karya)
-- Karya & Hak Cipta: Ari Suandi Putra (2026)
-- Mata Kuliah: Proyek Open Source
-- Kompatibel: DB Browser for SQLite, SQLite CLI, dan sql.js WebAssembly
-- ==============================================================================

PRAGMA foreign_keys = ON;
BEGIN TRANSACTION;

-- 1. TABEL TOKO (Multi-Tenant / Profil Usaha UMKM)
CREATE TABLE IF NOT EXISTS toko (
    id TEXT PRIMARY KEY,
    nama_usaha TEXT NOT NULL,
    kategori_usaha TEXT DEFAULT 'fnb',
    warna_tema TEXT DEFAULT 'burgundy',
    mode_gelap INTEGER DEFAULT 1,
    mata_uang TEXT DEFAULT 'IDR',
    alamat TEXT,
    telepon TEXT,
    tagline TEXT,
    catatan_struk TEXT,
    teks_promo TEXT,
    logo_url TEXT,
    koordinat_lat REAL DEFAULT -0.2285,
    koordinat_lng REAL DEFAULT 100.6345,
    radius_km REAL DEFAULT 5.0,
    nama_bank TEXT,
    no_rekening TEXT,
    pemilik_rekening TEXT,
    ewallet_name TEXT,
    ewallet_number TEXT,
    qris_image TEXT,
    diperbarui_pada TEXT
);

-- 2. TABEL PENGGUNA (Akun Pengguna, Owner & Kasir)
CREATE TABLE IF NOT EXISTS pengguna (
    id TEXT PRIMARY KEY,
    toko_id TEXT REFERENCES toko(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'owner',
    nama_lengkap TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT DEFAULT '123456',
    dibuat_pada TEXT
);

-- 3. TABEL PRODUK (Master Data Barang Fisik & Layanan Jasa)
CREATE TABLE IF NOT EXISTS produk (
    id TEXT PRIMARY KEY,
    toko_id TEXT REFERENCES toko(id) ON DELETE CASCADE,
    nama TEXT NOT NULL,
    tipe TEXT DEFAULT 'physical',
    harga REAL NOT NULL DEFAULT 0,
    stok REAL DEFAULT 0,
    kategori TEXT,
    sku TEXT,
    unit TEXT DEFAULT 'Pcs',
    ikon TEXT DEFAULT 'Package',
    gambar TEXT,
    promo TEXT,
    deskripsi TEXT,
    dibuat_pada TEXT
);

-- 4. TABEL TRANSAKSI (Transaksi Penjualan Kasir POS)
CREATE TABLE IF NOT EXISTS transaksi (
    id TEXT PRIMARY KEY,
    toko_id TEXT REFERENCES toko(id) ON DELETE CASCADE,
    kasir_id TEXT,
    nama_kasir TEXT,
    laci_id TEXT,
    nama_pelanggan TEXT DEFAULT 'Pelanggan Umum',
    no_meja TEXT DEFAULT '-',
    mode_pesanan TEXT DEFAULT 'dine_in',
    metode_bayar TEXT DEFAULT 'cash',
    subtotal REAL DEFAULT 0,
    diskon REAL DEFAULT 0,
    pajak REAL DEFAULT 0,
    ongkir REAL DEFAULT 0,
    total REAL NOT NULL,
    bayar REAL,
    kembalian REAL DEFAULT 0,
    status TEXT DEFAULT 'Paid',
    rincian_json TEXT,
    dibuat_pada TEXT
);

-- 5. TABEL RINCIAN TRANSAKSI (Item Detail Penjualan)
CREATE TABLE IF NOT EXISTS rincian_transaksi (
    id TEXT PRIMARY KEY,
    transaksi_id TEXT NOT NULL REFERENCES transaksi(id) ON DELETE CASCADE,
    produk_id TEXT,
    nama_produk TEXT,
    harga REAL,
    jumlah REAL,
    subtotal REAL
);

-- 6. TABEL LACI KASIR (Audit Shift & Serah Terima Kas Kasir)
CREATE TABLE IF NOT EXISTS laci_kasir (
    id TEXT PRIMARY KEY,
    toko_id TEXT REFERENCES toko(id) ON DELETE CASCADE,
    kasir_id TEXT,
    nama_kasir TEXT,
    status TEXT DEFAULT 'open',
    modal_awal REAL DEFAULT 0,
    total_penjualan REAL DEFAULT 0,
    total_pengeluaran REAL DEFAULT 0,
    kas_akhir REAL DEFAULT 0,
    selisih REAL DEFAULT 0,
    pengeluaran_json TEXT,
    dibuka_pada TEXT,
    ditutup_pada TEXT
);

-- 7. TABEL PENGIRIMAN (Navigasi & Logistik Kurir)
CREATE TABLE IF NOT EXISTS pengiriman (
    id TEXT PRIMARY KEY,
    toko_id TEXT REFERENCES toko(id) ON DELETE CASCADE,
    nama_penerima TEXT NOT NULL,
    telepon TEXT,
    alamat TEXT,
    kategori TEXT DEFAULT 'fnb',
    rincian_barang TEXT,
    nama_kurir TEXT,
    status TEXT DEFAULT 'Siap Kirim',
    jarak_km REAL DEFAULT 1.5,
    lat REAL,
    lng REAL,
    dibuat_pada TEXT
);

-- ==============================================================================
-- DATA AWAL (SEED MASTER DATA)
-- ==============================================================================

-- Seed Toko
INSERT OR REPLACE INTO toko (id, nama_usaha, kategori_usaha, warna_tema, mode_gelap, alamat, telepon, tagline, catatan_struk, koordinat_lat, koordinat_lng, radius_km, diperbarui_pada)
VALUES 
('toko-fnb', 'Kopi & Kuliner Batang Agam', 'fnb', 'emerald', 1, 'Kawasan Wisata RTH Batang Agam, Payakumbuh Barat', '081267894321', 'Cita Rasa Kopi & Kuliner Tradisi Payakumbuh', 'Terima kasih telah berkunjung di Batang Agam!', -0.2285, 100.6345, 5.0, datetime('now')),
('toko-retail', 'Navika Butik Fashion & Pakaian', 'retail', 'burgundy', 1, 'Jl. Sudirman No. 45, Pusat Niaga Payakumbuh', '081267891122', 'Gaya Modern, Nyaman, dan Berkualitas di Ranah Minang', 'Terima kasih telah berbelanja di Navika Butik!', -0.2248, 100.6315, 5.0, datetime('now')),
('toko-laundry', 'Batang Agam Express Laundry & Care', 'laundry', 'gold', 1, 'Kawasan Wisata Batang Agam, Dekat Jembatan Ratapan Ibu', '081267899988', 'Cucian Bersih, Harum, Cepat, dan Siap Antar-Jemput', 'Terima kasih telah mempercayakan pakaian Anda!', -0.2285, 100.6345, 5.0, datetime('now'));

-- Seed Pengguna (Akun Default)
INSERT OR REPLACE INTO pengguna (id, toko_id, role, nama_lengkap, email, password, dibuat_pada)
VALUES
('usr-admin-01', 'toko-fnb', 'owner', 'Ari Suandi Putra (Super Admin)', 'navika@gmail.com', '123456', datetime('now')),
('usr-fnb-owner', 'toko-fnb', 'owner', 'Arya Pratama (Owner F&B)', 'owner.fnb@navika.id', '123456', datetime('now')),
('usr-fnb-kasir', 'toko-fnb', 'kasir', 'Siti Rahma (Kasir F&B)', 'kasir.fnb@navika.id', '123456', datetime('now')),
('usr-retail-owner', 'toko-retail', 'owner', 'Dinda Permata (Owner Fashion)', 'owner.retail@navika.id', '123456', datetime('now')),
('usr-retail-kasir', 'toko-retail', 'kasir', 'Budi Santoso (Kasir Fashion)', 'kasir.retail@navika.id', '123456', datetime('now')),
('usr-jasa-owner', 'toko-laundry', 'owner', 'Hendra Saputra (Owner Laundry & Servis)', 'owner.jasa@navika.id', '123456', datetime('now'));

-- Seed Produk F&B
INSERT OR REPLACE INTO produk (id, toko_id, nama, tipe, harga, stok, kategori, sku, unit, ikon, dibuat_pada)
VALUES
('fnb-1', 'toko-fnb', 'Kopi Susu Gula Aren Asli', 'physical', 18000, 50, 'Minuman Kopi', 'KPS-001', 'Cup', 'Coffee', datetime('now')),
('fnb-2', 'toko-fnb', 'Matcha Latte Artisan Blend', 'physical', 24000, 35, 'Minuman Non-Kopi', 'MTC-002', 'Cup', 'CupSoda', datetime('now')),
('fnb-3', 'toko-fnb', 'Croissant Butter Paris Renyah', 'physical', 22000, 25, 'Pastry & Roti', 'CRS-003', 'Pcs', 'Croissant', datetime('now')),
('fnb-4', 'toko-fnb', 'Mie Pedas Batang Agam Komplit', 'physical', 16000, 40, 'Makanan Utama', 'MIE-004', 'Porsi', 'Utensils', datetime('now')),
('fnb-5', 'toko-fnb', 'Cold Brew Signature 250ml', 'physical', 28000, 20, 'Minuman Kopi', 'CLD-005', 'Botol', 'Coffee', datetime('now')),
('fnb-6', 'toko-fnb', 'Sewa Ruang Podcast / Jam', 'service', 150000, 999, 'Layanan Jasa', 'SRV-001', 'Jam', 'Sparkles', datetime('now'));

-- Seed Tugas Pengiriman
INSERT OR REPLACE INTO pengiriman (id, toko_id, nama_penerima, telepon, alamat, kategori, rincian_barang, nama_kurir, status, jarak_km, lat, lng, dibuat_pada)
VALUES
('DLV-201', 'toko-fnb', 'Ibu Rahmawati (Kafe Batang Agam)', '081267894321', 'Jl. Soekarno-Hatta No. 42, Batang Agam, Payakumbuh', 'fnb', '2x Matcha Latte, 1x Croissant Butter', 'Randi Pratama (Armada Motor)', 'On The Way', 1.8, -0.2285, 100.6345, datetime('now')),
('DLV-202', 'toko-fnb', 'Butik Busana Minang Indah', '081374561234', 'Kawasan Pasar Ibuh, Jembatan Ratapan Ibu', 'retail', '3x Kemeja Oxford, 2x Celana Chino', 'Hendra Wijaya (Armada Van)', 'Siap Kirim', 2.5, -0.2235, 100.6330, datetime('now'));

COMMIT;
