# NAVIKA (Navigasi • Niaga • Karya)

Aplikasi Micro-ERP dan Point of Sale (POS) terbuka untuk operasional UMKM, menggabungkan pemetaan logistik pengiriman, kasir ritel/F&B, dan pembukuan terintegrasi dengan mesin database SQLite lokal (WebAssembly).

---

## Fitur Utama

### 1. Navigasi (Peta Logistik & Kurir)
- Visualisasi peta interaktif dengan Leaflet (Peta Jalan & Satelit).
- Perhitungan estimasi jarak otomatis (Haversine Formula) dari toko ke titik tujuan.
- Manajemen status pengantaran armada kurir: Siap Kirim, On The Way, dan Selesai.
- Generator cetak Surat Jalan logistik resmi.

### 2. Niaga (Point of Sale & Kontrol Kasir)
- Buka laci shift kasir dengan pencatatan modal awal (float).
- Pencatatan pengeluaran kas kecil operasional (petty cash).
- Penyesuaian jenis usaha: F&B/Kafe, Butik/Retail Pakaian, Laundry, Bakery, dan Bengkel/Jasa.
- Checkout transaksi dengan kalkulasi diskon, PPN 11%, dan nominal kembalian otomatis.
- Tutup shift kasir dengan audit komparasi saldo ekspektasi sistem dan uang fisik.

### 3. Karya (Pembukuan & Database SQLite Standar)
- Database lokal mandiri menggunakan SQLite 3 (WebAssembly) tersimpan di IndexedDB browser.
- Ekspor laporan transaksi ke berkas CSV yang kompatibel dengan spreadsheet.
- Ekspor berkas database binary (`.sqlite`) dan script SQL dump (`.sql`).
- Cetak struk belanja thermal (58mm/80mm) dan kwitansi resmi dengan terbilang otomatis.

---

## Teknologi yang Digunakan

- **Frontend:** React 18, Vite, Tailwind CSS
- **State & Formulir:** Zustand, Formik, Yup
- **Peta & Animasi:** Leaflet, Framer Motion, Lucide React
- **Penyimpanan Data:** SQLite 3 Embedded (sql.js WASM) + IndexedDB Persistence

---

## Panduan Instalasi & Menjalankan

### Kebutuhan Sistem
- Node.js versi 18 atau lebih baru
- NPM versi 9 atau lebih baru
- Peramban web modern dengan dukungan WebAssembly & IndexedDB

### Langkah Pemasangan

1. Kloning repositori:
```bash
git clone https://github.com/aii0808/navika.git
cd navika
```

2. Pasang dependensi proyek:
```bash
npm install
```

3. Buat berkas konfigurasi lingkungan lokal dari template:
Salin berkas `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```

4. Jalankan aplikasi pada mode pengembangan:
```bash
npm run dev
```
Akses aplikasi melalui peramban di `http://localhost:5173`.

5. Bangun aplikasi untuk produksi:
```bash
npm run build
```
Berkas distribusi siap saji akan dibuat di dalam folder `dist/`.

---

## Akun Bawaan untuk Pengujian

Sistem telah menyediakan beberapa akun terdaftar untuk simulasi peran pengguna:

- **Super Admin / Owner:** `navika@gmail.com` / Sandi: `123456`
- **Owner F&B:** `owner.fnb@navika.id` / Sandi: `123456`
- **Kasir F&B:** `kasir.fnb@navika.id` / Sandi: `123456`
- **Owner Retail:** `owner.retail@navika.id` / Sandi: `123456`
- **Kasir Retail:** `kasir.retail@navika.id` / Sandi: `123456`

---

## Berkontribusi

Proyek ini terbuka bagi pengembang lain yang ingin berkontribusi, baik dalam perbaikan kendala (*bug fixes*), penambahan modul usaha baru, maupun perbaikan dokumentasi.

Silakan baca panduan lengkap pada berkas [CONTRIBUTING.md](CONTRIBUTING.md) sebelum mengajukan *Pull Request*.

---

## Lisensi

Proyek ini didistribusikan di bawah lisensi terbuka MIT. Lihat berkas [LICENSE](LICENSE) untuk informasi lebih lanjut.
