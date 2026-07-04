# Prompt: Bangun Aplikasi Kasir Rumah Makan v0.1

Gunakan prompt ini untuk memulai sesi coding baru bersama Claude.

---

## PROMPT UTAMA (copy semua teks di bawah ini)

---

Saya ingin membangun aplikasi kasir rumah makan versi 0.1. Tolong bantu saya membuatnya dari awal hingga bisa dijalankan.

## Deskripsi aplikasi

Aplikasi kasir sederhana untuk rumah makan yang berjalan di **Windows desktop** dan **Android tablet**. Semua data disimpan **100% lokal** menggunakan SQLite — tidak ada koneksi internet, tidak ada server, tidak ada cloud.

## Tech stack yang digunakan

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS
- **State management:** Zustand
- **Database lokal:** SQLite via `better-sqlite3` (untuk development/Windows) dan abstraction layer untuk nanti di-wrap ke Tauri atau Capacitor
- **Untuk v0.1 ini:** Jalankan sebagai web app biasa dulu (browser), database menggunakan **localStorage** atau **IndexedDB via idb** sebagai pengganti SQLite sementara agar bisa langsung dijalankan tanpa setup Tauri/Capacitor. Nanti di v0.2 baru migrasi ke SQLite native.

> Catatan: Gunakan `idb` (IndexedDB wrapper) untuk storage lokal sementara. Install via `npm install idb`.

## Fitur yang harus ada di v0.1 (TIDAK LEBIH dari ini)

### 1. Modul Input Menu (halaman admin sederhana)

- Tambah item menu baru (nama, harga, kategori)
- Edit item menu yang sudah ada
- Hapus item menu
- Toggle tersedia / habis per item
- Kategori: Makanan, Minuman, Lainnya (hardcoded dulu)
- Tampilan daftar semua menu yang sudah diinput

### 2. Modul Kasir (halaman utama)

- Grid tampilan menu berdasarkan kategori (tab: Semua / Makanan / Minuman / Lainnya)
- Klik menu → masuk ke keranjang
- Keranjang pesanan di sisi kanan: tampilkan item, qty, subtotal
- Tambah / kurangi qty item di keranjang
- Hapus item dari keranjang
- Hitung total otomatis
- Tombol "Proses Pembayaran" → tampilkan modal konfirmasi dengan total
- Di modal: input jumlah uang diterima → tampilkan kembalian
- Tombol "Selesai" → simpan transaksi ke IndexedDB, keranjang dikosongkan
- Nomor transaksi otomatis format: TRX-YYYYMMDD-XXX

## Struktur database (IndexedDB) yang harus dibuat

```
Object Store: menu
  - id: string (uuid)
  - nama: string
  - harga: number
  - kategori: 'makanan' | 'minuman' | 'lainnya'
  - tersedia: boolean
  - createdAt: string (ISO date)

Object Store: transaksi
  - id: string (uuid)
  - nomor: string (TRX-YYYYMMDD-XXX)
  - items: array of { menuId, nama, harga, qty, subtotal }
  - total: number
  - bayar: number
  - kembalian: number
  - createdAt: string (ISO date)
```

## Struktur folder project yang diinginkan

```
src/
├── db/
│   └── index.ts          ← semua operasi IndexedDB (getMenu, addMenu, saveTransaksi, dll)
├── stores/
│   ├── menuStore.ts      ← Zustand store untuk daftar menu
│   └── cartStore.ts      ← Zustand store untuk keranjang aktif
├── pages/
│   ├── KasirPage.tsx     ← halaman kasir utama
│   └── MenuPage.tsx      ← halaman input/kelola menu
├── components/
│   ├── MenuGrid.tsx      ← grid tampilan menu di kasir
│   ├── CartPanel.tsx     ← panel keranjang kanan
│   ├── PaymentModal.tsx  ← modal pembayaran
│   ├── MenuForm.tsx      ← form tambah/edit menu
│   └── MenuList.tsx      ← daftar menu di halaman admin
├── App.tsx               ← routing sederhana (2 halaman)
└── main.tsx
```

## Desain UI yang diinginkan

- Layout kasir: **2 kolom** — kiri 65% untuk grid menu, kanan 35% untuk keranjang
- Warna tema: netral, profesional — putih/abu, aksen warna hijau tua atau biru tua
- Font: sistem default (sans-serif)
- Responsif untuk layar **1024px ke atas** (tablet landscape dan desktop)
- Tombol besar dan mudah diklik (minimal 44px height) karena dipakai di touchscreen tablet
- Angka harga dalam format Rupiah: `Rp 15.000` (titik sebagai pemisah ribuan)

## Hal-hal yang TIDAK perlu dibuat di v0.1

- Login / autentikasi kasir
- Manajemen meja
- Laporan & grafik
- Printer struk
- Stok / inventory
- Diskon & promo
- Multi-shift

## Yang saya minta dari kamu

1. Buat semua file yang diperlukan lengkap dan siap dijalankan
2. Mulai dari `package.json` → setup Vite + React + TypeScript + Tailwind
3. Buat semua file sesuai struktur folder di atas
4. Pastikan aplikasi bisa dijalankan dengan `npm install && npm run dev`
5. Berikan instruksi singkat cara menjalankannya

Tolong buat semua kode secara lengkap, jangan diringkas atau dipotong. Jika ada file yang panjang, tetap tulis semuanya.

---

## Catatan untuk sesi berikutnya (v0.2)

Setelah v0.1 selesai dan berjalan, update selanjutnya akan mencakup:

- Migrasi storage dari IndexedDB ke SQLite native (Tauri untuk Windows, Capacitor untuk Android)
- Laporan harian sederhana
- Manajemen meja
- Multi kasir & shift
- Cetak struk

---

_Prompt ini dibuat untuk membangun aplikasi kasir rumah makan secara bertahap._
_Versi: 0.1 | Platform: Windows + Android tablet | Storage: Offline lokal_
