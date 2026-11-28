# Panduan Kontribusi NAVIKA

Terima kasih atas ketertarikan Anda untuk berkontribusi pada pengembangan NAVIKA.

## Cara Mengajukan Kontribusi

1. Fork repositori ini ke akun GitHub Anda.
2. Buat branch baru untuk fitur atau perbaikan Anda:
   ```bash
   git checkout -b fitur/nama-fitur
   ```
3. Lakukan pengujian dan pastikan kompilasi produksi berhasil:
   ```bash
   npm run build
   ```
4. Commit perubahan dengan pesan yang jelas:
   ```bash
   git commit -m "feat: deskripsi perubahan"
   ```
5. Push branch ke repositori fork Anda:
   ```bash
   git push origin fitur/nama-fitur
   ```
6. Buka Pull Request (PR) ke branch `main` repositori utama dengan deskripsi perubahan yang dibuat.

## Aturan Penulisan Kode

- Gunakan komponen fungsional React dan React Hooks.
- Pertahankan struktur database SQLite mandiri tanpa menambah dependensi eksternal yang tidak diperlukan.
- Jangan menyimpan kunci rahasia atau kredensial pada kode sumber.
