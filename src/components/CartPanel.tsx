import React, { useState } from "react";
import { useCartStore } from "../stores/cartStore";
import PaymentModal from "./PaymentModal";

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

export default function CartPanel() {
  const { items, removeItem, incrementQty, decrementQty, clearCart, total } = useCartStore();
  const [showPayment, setShowPayment] = useState(false);

  const grandTotal = total();
  const totalItems = items.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-gray-800 text-base">Pesanan</h2>
          {totalItems > 0 && <p className="text-xs text-gray-400">{totalItems} item</p>}
        </div>
        {items.length > 0 && (
          <button onClick={clearCart} className="text-xs text-red-400 hover:text-red-600 font-semibold transition-colors">
            Kosongkan
          </button>
        )}
      </div>

      {/* Items list */}
      <div className="flex-1 overflow-y-auto">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-3 py-10">
            <svg className="w-14 h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p className="text-sm font-medium text-gray-400">Keranjang kosong</p>
            <p className="text-xs text-gray-300">Pilih menu untuk memulai</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map(item => (
              <div key={item.menuId} className="px-4 py-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-semibold text-gray-800 text-sm leading-snug flex-1">{item.nama}</p>
                  <button
                    onClick={() => removeItem(item.menuId)}
                    className="text-gray-300 hover:text-red-400 transition-colors shrink-0 mt-0.5"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  {/* Qty controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => decrementQty(item.menuId)}
                      className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors font-bold text-base leading-none"
                    >
                      −
                    </button>
                    <span className="w-5 text-center font-bold text-gray-800 text-sm">{item.qty}</span>
                    <button
                      onClick={() => incrementQty(item.menuId)}
                      className="w-7 h-7 rounded-full border border-emerald-500 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-colors font-bold text-base leading-none"
                    >
                      +
                    </button>
                  </div>
                  <p className="font-bold text-gray-700 text-sm">{formatRupiah(item.subtotal)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 px-4 pt-3 pb-4 space-y-3">
        {/* Total */}
        <div className="flex justify-between items-center">
          <span className="font-bold text-gray-700">Total Harga</span>
          <span className="text-xl font-extrabold text-gray-900">{formatRupiah(grandTotal)}</span>
        </div>

        {/* Action buttons */}
        <button
          onClick={() => setShowPayment(true)}
          disabled={items.length === 0}
          className="w-full py-3 rounded-full bg-emerald-500 text-white font-bold text-sm hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Bayar
        </button>
      </div>

      {showPayment && <PaymentModal total={grandTotal} onClose={() => setShowPayment(false)} />}
    </div>
  );
}
