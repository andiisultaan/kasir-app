# Kasir App

Aplikasi kasir sederhana untuk rumah makan, dibuat untuk berjalan di **Windows desktop** dan **Android tablet**. Semua data disimpan **100% lokal** — tidak ada koneksi internet, server, atau cloud yang dibutuhkan.

## Fitur (v0.1)

**Modul Input Menu** (halaman admin)
- Tambah, edit, hapus item menu (nama, harga, kategori)
- Toggle status tersedia / habis
- Kategori: Makanan, Minuman, Lainnya

**Modul Kasir** (halaman utama)
- Grid menu per kategori dengan tab filter
- Keranjang pesanan: tambah/kurangi qty, hapus item, total otomatis
- Modal pembayaran: input uang diterima → hitung kembalian
- Simpan transaksi dengan nomor otomatis format `TRX-YYYYMMDD-XXX`

## Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS
- **State management:** Zustand
- **Penyimpanan lokal:** IndexedDB (via [`idb`](https://www.npmjs.com/package/idb))
- **Desktop shell:** [Tauri](https://tauri.app) (opsional, untuk build aplikasi Windows native)

## Cara Menjalankan

### Prasyarat

- [Node.js](https://nodejs.org) versi 18 atau lebih baru
- npm (terpasang bersama Node.js)

### Jalankan sebagai web app (mode paling cepat)

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` di browser.

### Build untuk produksi (web)

```bash
npm run build
npm run preview
```

### Jalankan sebagai aplikasi desktop (Tauri)

Membutuhkan [Rust](https://www.rust-lang.org/tools/install) dan Visual Studio Build Tools (C++) terpasang di Windows.

```bash
npm install
npm run tauri:dev
```

Untuk build installer Windows:

```bash
npm run tauri:build
```

Installer hasil build akan tersedia di `src-tauri/target/release/bundle/`.

## Struktur Folder

```
src/
├── db/           # operasi IndexedDB (menu, transaksi)
├── stores/       # Zustand store (menu, keranjang)
├── pages/        # KasirPage, MenuPage
├── components/   # MenuGrid, CartPanel, PaymentModal, MenuForm, MenuList
├── App.tsx       # routing sederhana
└── main.tsx
```

## Roadmap (v0.2)

- Migrasi storage dari IndexedDB ke SQLite native
- Laporan harian
- Manajemen meja
- Multi kasir & shift
- Cetak struk
