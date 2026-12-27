# Panduan Berkontribusi di NAVIKA

Terima kasih telah meluangkan waktu untuk ikut membangun **NAVIKA**! Proyek ini terbuka bagi siapa saja, termasuk kontributor pemula yang baru pertama kali berkontribusi di proyek *open source*.

---

## Cara Anda Dapat Membantu

Anda dapat berkontribusi dalam berbagai bentuk:

1. **Melaporkan Bug** — Menemukan tampilan rusak, hitungan keliru, atau error di konsol? Buka *Issue* baru dan sertakan langkah untuk mereproduksinya.
2. **Mengusulkan Fitur Baru** — Punya ide modul UMKM baru, peningkatan peta, atau kemudahan kasir? Diskusikan dulu melalui *Issue* sebelum mulai menulis kode besar.
3. **Memperbaiki Dokumentasi** — Merapikan penjelasan di `README.md`, komentar kode, atau contoh penggunaan.
4. **Mengirim Kode (Pull Request)** — Memperbaiki bug atau menambahkan fitur yang sudah disepakati di *Issue*.

---

## Persiapan Lingkungan Lokal

1. Pastikan **Node.js >= 18** dan **Git** sudah terpasang di komputer Anda.
2. Klik **Fork** pada repositori `aii0808/navika` ke akun GitHub Anda.
3. Clone repositori hasil fork dan pasang dependensi:
   ```bash
   git clone https://github.com/<username-anda>/navika.git
   cd navika
   npm install
   ```
4. Tambahkan repositori utama sebagai `upstream` agar mudah menyinkronkan pembaruan terbaru:
   ```bash
   git remote add upstream https://github.com/aii0808/navika.git
   ```
5. Jalankan server lokal untuk pengujian:
   ```bash
   npm run dev
   ```

---

## Alur Mengirim Pull Request (PR)

1. Selalu mulai dari branch `main` yang terbaru:
   ```bash
   git checkout main
   git pull upstream main
   ```
2. Buat branch khusus untuk pekerjaan Anda:
   - Fitur baru: `feat/nama-fitur`
   - Perbaikan bug: `fix/nama-bug`
   - Dokumentasi: `docs/nama-topik`
3. Tulis perubahan yang fokus pada satu masalah per PR agar mudah ditinjau.
4. Pastikan aplikasi lulus kompilasi produksi tanpa error:
   ```bash
   npm run build
   ```
5. Gunakan format pesan commit yang ringkas dan jelas:
   - `feat: tambah filter kategori di laporan`
   - `fix: perbaiki hitung kembalian pada checkout`
   - `docs: perjelas panduan instalasi Windows`
   - `refactor: sederhanakan query produk sqlite`
6. Push branch ke fork Anda lalu buka **Pull Request** ke branch `main` repositori utama:
   ```bash
   git push origin feat/nama-fitur
   ```

---

## Pedoman Kode & Keamanan

- **Komponen Fungsional:** Gunakan React functional components dan Hooks secara konsisten.
- **Database Mandiri:** Pertahankan arsitektur **SQLite 3 lokal (`src/services/sqlite.js`)** tanpa menambahkan ketergantungan backend berbayar atau API key rahasia.
- **Kode Bersih:** Hapus import, variabel, dan fungsi yang tidak terpakai sebelum commit. Tulis komentar singkat hanya untuk menjelaskan maksud logika, bukan paragraf panjang.
- **Lindungi Data Sensitif:** Jangan pernah melakukan commit file `.env`, token, atau kredensial pribadi.

---

## Etika Komunitas

- Saling menghormati, terbuka terhadap masukan konstruktif saat *code review*, dan ramah terhadap pemula.
- Fokus pada solusi teknis dan kualitas proyek bersama.
