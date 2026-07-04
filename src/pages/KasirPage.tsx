import React, { useState, useEffect } from "react";
import { useMenuStore } from "../stores/menuStore";
import { useCartStore } from "../stores/cartStore";
import MenuGrid from "../components/MenuGrid";
import CartSheet from "../components/CartSheet";

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

export default function KasirPage() {
  const { items, fetchAll, loading } = useMenuStore();
  const cartItems = useCartStore(s => s.items);
  const total = useCartStore(s => s.total);
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const totalItems = cartItems.reduce((s, i) => s + i.qty, 0);
  const grandTotal = total();

  return (
    <div className="flex flex-col h-full relative">
      {/* Menu Grid - full width */}
      <div className="flex-1 overflow-hidden px-3 pt-3 pb-0">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-400 h-full">
            <svg className="w-8 h-8 animate-spin text-emerald-400" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <p className="text-sm">Memuat menu...</p>
          </div>
        ) : (
          <MenuGrid items={items} />
        )}
      </div>

      {/* Floating cart button */}
      {totalItems > 0 && (
        <div className="px-3 pb-3 pt-2 bg-transparent">
          <button onClick={() => setShowCart(true)} className="w-full bg-emerald-600 text-white rounded-2xl h-14 flex items-center justify-between px-5 shadow-lg active:scale-95 transition-transform">
            <div className="bg-white/20 rounded-xl w-8 h-8 flex items-center justify-center font-bold text-sm">{totalItems}</div>
            <span className="font-bold text-base">Lihat Pesanan</span>
            <span className="font-bold text-base">{formatRupiah(grandTotal)}</span>
          </button>
        </div>
      )}

      {/* Cart Bottom Sheet */}
      {showCart && <CartSheet onClose={() => setShowCart(false)} />}
    </div>
  );
}
