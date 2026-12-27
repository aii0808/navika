# NAVIKA — Micro-ERP & Kasir POS Open Source

**Demo Online (GitHub Pages):** https://aii0808.github.io/navika/

**NAVIKA** (*Navigasi • Niaga • Karya*) adalah aplikasi kasir (Point of Sale), peta logistik pengiriman, dan pembukuan keuangan untuk UMKM yang berjalan langsung di browser. Seluruh data tersimpan secara lokal menggunakan **SQLite 3 (WebAssembly)** dan **IndexedDB**, sehingga tetap berfungsi penuh tanpa server berbayar maupun koneksi internet.

---

## Ringkasan Fitur

- **Navigasi (Peta & Logistik)** — Peta interaktif Leaflet (Street View & Satelit), hitung jarak otomatis ke alamat pelanggan, estimasi ongkir, manajemen status kurir (*Siap Kirim → On The Way → Selesai*), kirim notifikasi WhatsApp, dan cetak Surat Jalan.
- **Niaga (Kasir POS & Audit Shift)** — Buka/tutup shift kasir dengan modal awal (*float*), catat kas keluar (*petty cash*), katalog multi-usaha (F&B, Retail/Fashion, Laundry, Bakery, Bengkel/Jasa), diskon, PPN 11%, pembayaran tunai/QRIS/transfer/debit, dan rekonsiliasi selisih kas otomatis.
- **Karya (Pembukuan & Database SQLite)** — Laporan keuangan dengan ekspor CSV/Excel, cetak Struk Thermal & Kwitansi terbilang, konsol query SQL langsung di aplikasi, serta fitur unduh/pulihkan file database `.sqlite` dan `.sql`.

---

## Teknologi Utama

| Lapisan | Teknologi |
| --- | --- |
| Antarmuka | React 18, Vite 5, Tailwind CSS |
| Manajemen State & Form | Zustand, Formik, Yup |
| Peta & Visual | Leaflet, Framer Motion, Lucide Icons |
| Database Lokal | SQLite 3 (`sql.js` WebAssembly) + IndexedDB |

---

## Panduan Pemasangan (Untuk Pemula)

Ikuti langkah berikut secara berurutan untuk menjalankan NAVIKA di komputer Anda.

### 1. Siapkan Peralatan Dasar

Pastikan komputer Anda sudah memiliki:
- **Node.js (versi 18 atau lebih baru)** — Unduh versi LTS dari [nodejs.org](https://nodejs.org/), lalu instal seperti aplikasi biasa (*Next → Finish*).
- **Git** *(opsional, untuk mengambil kode via terminal)* — Unduh dari [git-scm.com](https://git-scm.com/). Jika tidak ingin memakai Git, Anda cukup klik tombol **Code → Download ZIP** di halaman GitHub ini lalu ekstrak foldernya.
- **Browser modern** — Google Chrome, Microsoft Edge, Firefox, atau Brave.

Untuk memastikan Node.js sudah terpasang, buka **Terminal / Command Prompt / PowerShell**, lalu ketik:

```bash
node -v
npm -v
```

Jika muncul nomor versi (misalnya `v20.x.x` dan `10.x.x`), Anda siap melanjutkan.

### 2. Unduh Kode Proyek

Lewat Git:

```bash
git clone https://github.com/aii0808/navika.git
cd navika
```

*(Jika mengunduh file ZIP, ekstrak dulu lalu buka folder `navika` di terminal.)*

### 3. Pasang Dependensi

Jalankan perintah berikut sekali saja di dalam folder `navika` untuk mengunduh pustaka yang dibutuhkan:

```bash
npm install
```

### 4. Siapkan Konfigurasi Lingkungan (Opsional)

Salin berkas contoh `.env.example` menjadi `.env`:

- **Windows (PowerShell / CMD):**
  ```powershell
  copy .env.example .env
  ```
- **macOS / Linux:**
  ```bash
  cp .env.example .env
  ```

> **Catatan:** Aplikasi tetap berjalan normal walau langkah ini dilewati karena pengaturan bawaan sudah disiapkan.

### 5. Jalankan Aplikasi

```bash
npm run dev
```

Setelah muncul alamat lokal di terminal, buka browser dan kunjungi:

```
http://localhost:5173
```

### 6. Build untuk Produksi (Opsional)

Untuk menghasilkan berkas siap unggah ke hosting statis (Netlify, Vercel, GitHub Pages, dsb.):

```bash
npm run build
```

Hasil build tersimpan di dalam folder `dist/`. Untuk meninjau hasil build secara lokal, jalankan `npm run preview`.

### Solusi Masalah Umum Pemula

- **`npm` tidak dikenali:** Tutup terminal lalu buka ulang setelah selesai menginstal Node.js.
- **Port `5173` sedang dipakai:** Vite akan otomatis berpindah ke port berikutnya (misalnya `5174`); cek URL yang tampil di terminal.
- **Ingin mereset data uji lokal:** Hapus *Site Data / IndexedDB* pada browser atau gunakan tombol **Reset Data** di menu *Laporan Keuangan*.

---

## Akun Uji Coba Bawaan

Anda dapat langsung masuk menggunakan akun bawaan berikut (atau mendaftarkan usaha baru lewat tab **Daftar Usaha Baru**):

| Peran | Email | Kata Sandi | Jenis Usaha |
| --- | --- | --- | --- |
| Super Admin / Owner | `navika@gmail.com` | `123456` | F&B (Kopi & Kuliner) |
| Owner F&B | `owner.fnb@navika.id` | `123456` | F&B (Kopi & Kuliner) |
| Kasir F&B | `kasir.fnb@navika.id` | `123456` | F&B (Kopi & Kuliner) |
| Owner Retail | `owner.retail@navika.id` | `123456` | Butik & Fashion |
| Kasir Retail | `kasir.retail@navika.id` | `123456` | Butik & Fashion |
| Owner Jasa / Laundry | `owner.jasa@navika.id` | `123456` | Laundry & Servis |

---

## Struktur Folder Proyek

```text
navika/
├── public/                  # Aset statis (file WASM SQLite)
├── src/
│   ├── components/          # Komponen UI, navbar, sidebar, peta, cetak dokumen
│   ├── hooks/               # Custom React hooks (auth, tema, notifikasi)
│   ├── pages/               # Halaman utama (admin, auth, katalog publik, POS)
│   ├── services/            # Mesin SQLite (sqlite.js), layer data (api.js), preset usaha
│   ├── store/               # State global Zustand (keranjang, shift, tema, user)
│   ├── utils/               # Helper format Rupiah & audio efek UI
│   └── App.jsx              # Root navigasi aplikasi
├── navika_sqlite_schema.sql # Skema SQL murni untuk SQLite 3
├── .env.example             # Contoh variabel lingkungan
├── CONTRIBUTING.md          # Panduan lengkap cara berkontribusi
└── package.json             # Daftar dependensi & skrip npm
```

---

## Cara Berkontribusi

Semua bentuk kontribusi sangat diterima — mulai dari pemula hingga pengembang berpengalaman! Anda tidak harus menulis kode untuk membantu:

- **Laporkan bug atau usulkan fitur** lewat tab **Issues** di GitHub.
- **Perbaiki dokumentasi** (salah ketik, terjemahan, atau kejelasan panduan).
- **Kirim perbaikan kode atau fitur baru** melalui *Pull Request* (PR).

### Alur Singkat Kontribusi Kode

1. **Fork** repositori ini ke akun GitHub Anda (klik tombol *Fork* di kanan atas).
2. **Clone** hasil fork ke komputer Anda:
   ```bash
   git clone https://github.com/<username-anda>/navika.git
   cd navika
   ```
3. **Buat branch baru** sesuai topik perubahan:
   ```bash
   git checkout -b fitur/nama-fitur-anda
   ```
4. **Lakukan perubahan**, lalu pastikan build tetap sukses:
   ```bash
   npm run build
   ```
5. **Commit & Push** ke fork Anda:
   ```bash
   git add .
   git commit -m "feat: penjelasan singkat perubahan"
   git push origin fitur/nama-fitur-anda
   ```
6. **Buka Pull Request (PR)** di repositori utama dan jelaskan apa yang Anda ubah beserta tangkapan layar jika menyentuh tampilan UI.

Baca rincian lengkap etika, konvensi pesan commit, dan checklist PR di [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Lisensi

NAVIKA dirilis sebagai perangkat lunak sumber terbuka (*open source*) di bawah **MIT License** — bebas digunakan, dimodifikasi, dan didistribusikan dengan mencantumkan atribusi pengembang asli (lihat [opensource.org/licenses/MIT](https://opensource.org/licenses/MIT)).
