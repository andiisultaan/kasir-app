import React, { useState, useRef } from "react";
import { MenuItem, Kategori } from "../db";
import { useMenuStore } from "../stores/menuStore";

interface MenuFormProps {
  existing?: MenuItem;
  onDone: () => void;
}

export default function MenuForm({ existing, onDone }: MenuFormProps) {
  const { add, update } = useMenuStore();
  const [nama, setNama] = useState(existing?.nama ?? "");
  const [harga, setHarga] = useState(existing?.harga ? existing.harga.toLocaleString("id-ID") : "");
  const [kategori, setKategori] = useState<Kategori>(existing?.kategori ?? "makanan");
  const [tersedia, setTersedia] = useState(existing?.tersedia ?? true);
  const [gambar, setGambar] = useState<string | undefined>(existing?.gambar);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return setError("Nama wajib diisi");
    const hargaNum = parseInt(harga.replace(/\D/g, ""), 10);
    if (isNaN(hargaNum) || hargaNum <= 0) return setError("Harga tidak valid");

    if (existing) {
      await update({ ...existing, nama: nama.trim(), harga: hargaNum, kategori, tersedia, gambar });
    } else {
      await add({ nama: nama.trim(), harga: hargaNum, kategori, tersedia, gambar });
    }
    onDone();
  };

  const formatHarga = (val: string) => {
    const num = val.replace(/\D/g, "");
    return num ? parseInt(num).toLocaleString("id-ID") : "";
  };

  const handleGambar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setGambar(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* Gambar - opsional */}
      <div>
        <label className="block text-sm font-semibold text-gray-600 mb-1">
          Foto Menu <span className="text-gray-400 font-normal text-xs">(opsional)</span>
        </label>
        <div
          onClick={() => fileInputRef.current?.click()}
          className="relative w-full h-32 border-2 border-dashed border-gray-300 rounded-lg overflow-hidden cursor-pointer hover:border-emerald-400 transition-colors bg-gray-50 flex items-center justify-center"
        >
          {gambar ? (
            <>
              <img src={gambar} alt="preview" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <span className="text-white text-xs font-semibold">Ganti Foto</span>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1 text-gray-400">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-xs">Klik untuk pilih foto</span>
            </div>
          )}
        </div>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleGambar} />
        {gambar && (
          <button type="button" onClick={() => setGambar(undefined)} className="mt-1 text-xs text-red-500 hover:text-red-700">
            Hapus foto
          </button>
        )}
      </div>

      {/* Nama */}
      <div>
        <label className="block text-sm font-semibold text-gray-600 mb-1">Nama Menu</label>
        <input
          type="text"
          value={nama}
          onChange={e => { setNama(e.target.value); setError(""); }}
          placeholder="Contoh: Nasi Goreng Spesial"
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
        />
      </div>

      {/* Harga */}
      <div>
        <label className="block text-sm font-semibold text-gray-600 mb-1">Harga</label>
        <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden focus-within:border-emerald-500 transition-colors">
          <span className="px-3 text-sm text-gray-500 bg-gray-50 border-r border-gray-300 py-2.5">Rp</span>
          <input
            type="text"
            value={harga}
            onChange={e => { setHarga(formatHarga(e.target.value)); setError(""); }}
            placeholder="15.000"
            className="flex-1 px-3 py-2.5 text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* Kategori */}
      <div>
        <label className="block text-sm font-semibold text-gray-600 mb-1">Kategori</label>
        <div className="grid grid-cols-3 gap-2">
          {(["makanan", "minuman", "lainnya"] as Kategori[]).map(val => (
            <button
              key={val}
              type="button"
              onClick={() => setKategori(val)}
              className={`py-2 rounded-lg text-sm font-semibold border transition-all capitalize ${kategori === val ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-gray-600 border-gray-300 hover:border-emerald-400"}`}
            >
              {val}
            </button>
          ))}
        </div>
      </div>

      {/* Tersedia toggle */}
      <div
        className="flex items-center justify-between border border-gray-300 rounded-lg px-3 py-2.5 cursor-pointer select-none"
        onClick={() => setTersedia(!tersedia)}
      >
        <span className="text-sm font-semibold text-gray-600">Status Menu</span>
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium ${tersedia ? "text-emerald-600" : "text-gray-400"}`}>{tersedia ? "Tersedia" : "Habis"}</span>
          <div className={`w-10 h-5 rounded-full relative transition-colors ${tersedia ? "bg-emerald-500" : "bg-gray-300"}`}>
            <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${tersedia ? "translate-x-5" : "translate-x-0.5"}`} />
          </div>
        </div>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="flex gap-2 pt-1">
        <button type="button" onClick={onDone} className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
          Batal
        </button>
        <button type="submit" className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors">
          {existing ? "Simpan" : "Tambah"}
        </button>
      </div>
    </form>
  );
}
