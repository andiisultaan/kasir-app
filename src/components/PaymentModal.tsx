import React, { useState, useRef, useEffect } from "react";
import { useCartStore } from "../stores/cartStore";
import { saveTransaksi, TransaksiItem } from "../db";
import { buildReceipt } from "../utils/escpos";
import { printBytes, isBluetoothSupported, openBluetoothSettings, isAndroid } from "../utils/bluetoothPrint";

interface PaymentModalProps {
  total: number;
  onClose: () => void;
}

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

const QUICK_AMOUNTS = [10000, 20000, 50000, 100000];

export default function PaymentModal({ total, onClose }: PaymentModalProps) {
  const { items, clearCart } = useCartStore();
  const [bayar, setBayar] = useState("");
  const [status, setStatus] = useState<"input" | "success">("input");
  const [nomorTrx, setNomorTrx] = useState("");
  const [itemsSnapshot, setItemsSnapshot] = useState<TransaksiItem[]>([]);
  const [totalSnapshot, setTotalSnapshot] = useState(0);
  const [printStatus, setPrintStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [printError, setPrintError] = useState("");
  const [showStruk, setShowStruk] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === "input") inputRef.current?.focus();
  }, [status]);

  const bayarNum = parseInt(bayar.replace(/\D/g, ""), 10) || 0;
  const activeTotal = totalSnapshot || total;
  const kembalian = bayarNum - activeTotal;
  const valid = bayarNum >= activeTotal;

  const handleSelesai = async () => {
    if (!valid) return;
    const snapshot = items.map(i => ({ ...i }));
    const snapshotTotal = total;
    const trx = await saveTransaksi({
      items: snapshot,
      total: snapshotTotal,
      bayar: bayarNum,
      kembalian: bayarNum - snapshotTotal,
    });
    setItemsSnapshot(snapshot);
    setTotalSnapshot(snapshotTotal);
    setNomorTrx(trx.nomor);
    clearCart();
    setStatus("success");
  };

  const handleCetak = async () => {
    setPrintStatus("loading");
    setPrintError("");
    try {
      const now = new Date();
      const tanggal = now.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" }) + "  " + now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      const bytes = buildReceipt({
        namaWarung: "KasirApp",
        nomor: nomorTrx,
        tanggal,
        items: itemsSnapshot.map(i => ({ nama: i.nama, qty: i.qty, harga: i.harga, subtotal: i.subtotal })),
        total: activeTotal,
        bayar: bayarNum,
        kembalian: bayarNum - activeTotal,
      });
      await printBytes(bytes);
      setPrintStatus("success");
    } catch (e: any) {
      setPrintStatus("error");
      setPrintError(e?.message ?? "Gagal mencetak");
    }
  };

  const formatInput = (val: string) => {
    const num = val.replace(/\D/g, "");
    return num ? parseInt(num).toLocaleString("id-ID") : "";
  };

  const addQuick = (amount: number) => {
    const current = parseInt(bayar.replace(/\D/g, ""), 10) || 0;
    setBayar(formatInput((current + amount).toString()));
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
        {status === "input" ? (
          <>
            {/* Header */}
            <div className="bg-emerald-700 px-6 py-5">
              <h2 className="text-white font-bold text-lg">Proses Pembayaran</h2>
              <p className="text-emerald-200 text-sm mt-0.5">{items.length} item pesanan</p>
            </div>

            <div className="p-5 space-y-4">
              {/* Order summary */}
              <div className="bg-gray-50 rounded-xl p-3 space-y-1.5 max-h-32 overflow-y-auto">
                {items.map(item => (
                  <div key={item.menuId} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.nama} <span className="text-gray-400">×{item.qty}</span>
                    </span>
                    <span className="font-semibold text-gray-700">{formatRupiah(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="flex justify-between items-center bg-gray-100 rounded-xl px-4 py-3">
                <span className="font-bold text-gray-800">Total Tagihan</span>
                <span className="font-extrabold text-xl text-gray-800">{formatRupiah(total)}</span>
              </div>

              {/* Bayar input */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Uang Diterima</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400 text-lg">Rp</span>
                  <input
                    ref={inputRef}
                    type="text"
                    inputMode="numeric"
                    value={bayar}
                    onChange={e => setBayar(formatInput(e.target.value))}
                    placeholder="0"
                    className="w-full border-2 border-gray-200 rounded-2xl pl-12 pr-4 py-3 text-2xl font-extrabold text-right focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                {/* Quick amount buttons */}
                <div className="flex gap-2 mt-2">
                  {QUICK_AMOUNTS.map(amt => (
                    <button key={amt} onClick={() => addQuick(amt)} className="flex-1 h-9 rounded-xl bg-gray-100 hover:bg-emerald-100 hover:text-emerald-700 text-gray-600 text-xs font-bold transition-colors">
                      +{(amt / 1000).toFixed(0)}rb
                    </button>
                  ))}
                </div>
              </div>

              {/* Kembalian */}
              {bayar && (
                <div className={`flex justify-between items-center px-4 py-3 rounded-2xl ${valid ? "bg-emerald-50 border border-emerald-200" : "bg-red-50 border border-red-200"}`}>
                  <span className={`text-sm font-bold flex items-center gap-1.5 ${valid ? "text-emerald-700" : "text-red-600"}`}>
                    {valid ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    )}
                    {valid ? "Kembalian" : "Kurang"}
                  </span>
                  <span className={`font-extrabold text-lg ${valid ? "text-emerald-700" : "text-red-600"}`}>{formatRupiah(Math.abs(kembalian))}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button onClick={onClose} className="flex-1 h-12 border-2 border-gray-200 rounded-2xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors">
                  Batal
                </button>
                <button onClick={handleSelesai} disabled={!valid} className="flex-1 h-12 bg-emerald-600 text-white rounded-2xl text-sm font-bold hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                  Selesai
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="p-6 text-center space-y-4">
            {!showStruk ? (
              <>
                <div className="w-20 h-20 bg-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-extrabold text-gray-800 text-xl">Pembayaran Berhasil!</p>
                  <p className="text-xs text-gray-400 mt-1 font-mono tracking-wide">{nomorTrx}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 text-left space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Tagihan</span>
                    <span className="font-bold text-gray-800">{formatRupiah(activeTotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Uang Diterima</span>
                    <span className="font-bold text-gray-800">{formatRupiah(bayarNum)}</span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-dashed border-gray-200 pt-3">
                    <span className="font-bold text-emerald-700">Kembalian</span>
                    <span className="font-extrabold text-emerald-700 text-lg">{formatRupiah(bayarNum - activeTotal)}</span>
                  </div>
                </div>

                {/* Tombol lihat struk */}
                <button onClick={() => setShowStruk(true)} className="w-full h-12 border-2 border-gray-200 rounded-2xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Lihat Struk
                </button>

                {/* Print button */}
                {isBluetoothSupported() && (
                  <div className="space-y-2">
                    <button
                      onClick={handleCetak}
                      disabled={printStatus === "loading" || printStatus === "success"}
                      className={`w-full h-12 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors
                      ${printStatus === "success" ? "bg-gray-100 text-gray-400 cursor-default" : printStatus === "loading" ? "bg-blue-50 text-blue-400 cursor-wait" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                    >
                      {printStatus === "loading" ? (
                        <>
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                          </svg>
                          Mencetak...
                        </>
                      ) : printStatus === "success" ? (
                        <>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Struk Tercetak
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                            />
                          </svg>
                          Cetak Struk (RPP02N)
                        </>
                      )}
                    </button>
                    {printStatus === "error" && (
                      <div className="text-xs text-red-500 bg-red-50 rounded-xl p-3 space-y-2">
                        <p className="font-bold">❌ Gagal mencetak</p>
                        <p className="font-mono text-red-600 bg-red-100 rounded p-1 break-all">{printError}</p>
                        {printError.includes("[WebBT]") ? (
                          <p className="text-orange-600 font-medium">⚠️ APK tidak mendeteksi Tauri. Coba uninstall dan install ulang APK terbaru.</p>
                        ) : printError.toLowerCase().includes("tidak ditemukan") ? (
                          <div className="space-y-1">
                            <p className="text-gray-600 font-medium">Printer RPP02N tidak ada di daftar paired.</p>
                            <p className="text-gray-500">Buka Pengaturan Bluetooth → pair RPP02N dulu.</p>
                            {isAndroid() && (
                              <button onClick={() => openBluetoothSettings()} className="mt-1 w-full py-2 bg-blue-600 text-white rounded-lg text-xs font-bold">
                                📱 Buka Pengaturan Bluetooth
                              </button>
                            )}
                          </div>
                        ) : (
                          <p className="text-gray-500">Pastikan printer RPP02N menyala, lalu coba lagi.</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <button onClick={onClose} className="w-full h-12 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-colors">
                  Transaksi Baru
                </button>
              </>
            ) : (
              /* Preview Struk */
              <>
                <div className="flex items-center justify-between mb-2">
                  <button onClick={() => setShowStruk(false)} className="text-gray-400 hover:text-gray-600 flex items-center gap-1 text-sm">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Kembali
                  </button>
                  <p className="text-sm font-bold text-gray-600">Preview Struk</p>
                  <div className="w-16" />
                </div>

                {/* Kertas struk */}
                <div className="bg-white border border-gray-200 rounded-lg p-4 text-left font-mono text-xs shadow-inner max-h-80 overflow-y-auto">
                  <p className="text-center font-bold text-base mb-1">KasirApp</p>
                  <p className="text-center text-gray-400 text-xs mb-3">{new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}</p>
                  <p className="text-gray-500">No: {nomorTrx}</p>
                  <p className="border-t border-dashed border-gray-300 my-2" />
                  {itemsSnapshot.map(item => (
                    <div key={item.menuId} className="mb-1">
                      <p className="text-gray-800 font-semibold">{item.nama}</p>
                      <div className="flex justify-between text-gray-600">
                        <span>
                          {item.qty} x {formatRupiah(item.harga)}
                        </span>
                        <span>{formatRupiah(item.subtotal)}</span>
                      </div>
                    </div>
                  ))}
                  <p className="border-t border-dashed border-gray-300 my-2" />
                  <div className="flex justify-between font-bold text-gray-800">
                    <span>TOTAL</span>
                    <span>{formatRupiah(activeTotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Bayar</span>
                    <span>{formatRupiah(bayarNum)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-emerald-700">
                    <span>Kembali</span>
                    <span>{formatRupiah(bayarNum - activeTotal)}</span>
                  </div>
                  <p className="border-t border-dashed border-gray-300 my-2" />
                  <p className="text-center text-gray-400">Terima kasih!</p>
                </div>

                <button onClick={onClose} className="w-full h-12 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-colors">
                  Transaksi Baru
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
