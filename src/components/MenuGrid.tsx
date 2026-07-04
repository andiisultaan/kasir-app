import React, { useState } from "react";
import { MenuItem, Kategori } from "../db";
import { useCartStore } from "../stores/cartStore";

interface MenuGridProps {
  items: MenuItem[];
}

type TabKategori = "semua" | Kategori;

const TABS: { label: string; value: TabKategori }[] = [
  { label: "Semua", value: "semua" },
  { label: "Makanan", value: "makanan" },
  { label: "Minuman", value: "minuman" },
  { label: "Lainnya", value: "lainnya" },
];

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

function MenuCardImage({ gambar, nama, kategori }: { gambar?: string; nama: string; kategori: string }) {
  if (gambar) {
    return <img src={gambar} alt={nama} className="w-full h-full object-cover" />;
  }
  const colors: Record<string, string> = {
    makanan: "bg-orange-100 text-orange-300",
    minuman: "bg-blue-100 text-blue-300",
    lainnya: "bg-purple-100 text-purple-300",
  };
  return (
    <div className={`w-full h-full flex items-center justify-center ${colors[kategori] ?? "bg-gray-100 text-gray-300"}`}>
      <span className="text-4xl font-bold">{nama.charAt(0).toUpperCase()}</span>
    </div>
  );
}

export default function MenuGrid({ items }: MenuGridProps) {
  const [activeTab, setActiveTab] = useState<TabKategori>("semua");
  const [search, setSearch] = useState("");
  const addItem = useCartStore(s => s.addItem);
  const cartItems = useCartStore(s => s.items);

  const filtered = items.filter(m => {
    const matchKat = activeTab === "semua" || m.kategori === activeTab;
    const matchSearch = m.nama.toLowerCase().includes(search.toLowerCase());
    return matchKat && matchSearch;
  });

  const getQty = (id: string) => cartItems.find(i => i.menuId === id)?.qty ?? 0;

  return (
    <div className="flex flex-col h-full">
      {/* Search bar */}
      <div className="relative mb-3">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Cari produk di sini"
          className="w-full bg-white border border-gray-200 rounded-full pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-400 transition-colors shadow-sm"
        />
        {search && (
          <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {TABS.map(tab => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`flex-shrink-0 h-9 px-4 rounded-full text-sm font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === tab.value ? "bg-emerald-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:border-gray-400"
            }`}
          >
            {activeTab === tab.value && (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            )}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-2">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm font-medium">Tidak ada menu ditemukan</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5 overflow-y-auto flex-1 pb-2 items-start auto-rows-max">
          {filtered.map(menu => {
            const qty = getQty(menu.id);
            return (
              <div
                key={menu.id}
                onClick={() => menu.tersedia && addItem(menu)}
                className={`relative rounded-2xl overflow-hidden bg-white shadow-sm border border-gray-100 flex flex-col transition-all ${
                  menu.tersedia ? "cursor-pointer hover:shadow-md hover:border-emerald-200 active:scale-[0.98]" : "opacity-50 cursor-not-allowed"
                }`}
              >
                {/* Badge qty */}
                {qty > 0 && <span className="absolute top-2 right-2 z-10 min-w-[1.5rem] h-6 px-1.5 bg-emerald-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-md">{qty}</span>}
                {/* Badge habis */}
                {!menu.tersedia && <span className="absolute top-2 left-2 z-10 text-xs bg-red-500 text-white px-2 py-0.5 rounded-full font-semibold shadow">Habis</span>}

                {/* Gambar */}
                <div className="w-full aspect-[4/3] overflow-hidden bg-gray-50 flex-shrink-0">
                  <MenuCardImage gambar={menu.gambar} nama={menu.nama} kategori={menu.kategori} />
                </div>

                {/* Info */}
                <div className="p-3 flex flex-col gap-1.5">
                  <p className="font-semibold text-gray-800 text-sm leading-snug line-clamp-2">{menu.nama}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-emerald-600 font-bold text-sm">{formatRupiah(menu.harga)}</p>
                    {menu.tersedia && (
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white transition-colors ${qty > 0 ? "bg-emerald-500" : "bg-emerald-400"}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
