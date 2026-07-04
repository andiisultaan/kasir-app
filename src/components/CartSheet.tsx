import React, { useState } from "react";
import { useCartStore } from "../stores/cartStore";
import PaymentModal from "./PaymentModal";

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

interface CartSheetProps {
  onClose: () => void;
}

export default function CartSheet({ onClose }: CartSheetProps) {
  const { items, removeItem, incrementQty, decrementQty, clearCart, total } = useCartStore();
  const [showPayment, setShowPayment] = useState(false);

  const grandTotal = total();
  const totalItems = items.reduce((s, i) => s + i.qty, 0);

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />

      {/* Bottom Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-2xl flex flex-col" style={{ maxHeight: "80vh" }}>
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="px-4 py-2 flex items-center justify-between border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-800 text-base">Pesanan</h2>
            <p className="text-xs text-gray-400">{totalItems} item</p>
          </div>
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button onClick={clearCart} className="text-xs text-red-400 font-semibold py-1 px-2 rounded-lg bg-red-50 active:bg-red-100 transition-colors">
                Kosongkan
              </button>
            )}
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 active:bg-gray-200">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto">
          <div className="divide-y divide-gray-100">
            {items.map(item => (
              <div key={item.menuId} className="px-4 py-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-semibold text-gray-800 text-sm leading-snug flex-1">{item.nama}</p>
                  <button onClick={() => removeItem(item.menuId)} className="text-gray-300 active:text-red-400 shrink-0 mt-0.5 p-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button onClick={() => decrementQty(item.menuId)} className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 active:bg-gray-100 font-bold text-lg leading-none">
                      −
                    </button>
                    <span className="w-6 text-center font-bold text-gray-800">{item.qty}</span>
                    <button onClick={() => incrementQty(item.menuId)} className="w-8 h-8 rounded-full border border-emerald-500 flex items-center justify-center text-emerald-600 active:bg-emerald-50 font-bold text-lg leading-none">
                      +
                    </button>
                  </div>
                  <p className="font-bold text-gray-700 text-sm">{formatRupiah(item.subtotal)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-4 pt-3 pb-5 space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-bold text-gray-700">Total Harga</span>
            <span className="text-xl font-extrabold text-gray-900">{formatRupiah(grandTotal)}</span>
          </div>
          <button onClick={() => setShowPayment(true)} disabled={items.length === 0} className="w-full py-4 rounded-2xl bg-emerald-500 text-white font-bold text-base active:bg-emerald-600 disabled:opacity-40 transition-colors">
            Bayar Sekarang
          </button>
        </div>
      </div>

      {showPayment && (
        <PaymentModal
          total={grandTotal}
          onClose={() => {
            setShowPayment(false);
            onClose();
          }}
        />
      )}
    </>
  );
}
