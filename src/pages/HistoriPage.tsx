import { useEffect, useState } from "react";
import { getAllTransaksi, deleteTransaksi, Transaksi } from "../db";
import { buildReceipt } from "../utils/escpos";
import { isBluetoothSupported, printBytes } from "../utils/bluetoothPrint";

export default function HistoriPage() {
  const [transaksiList, setTransaksiList] = useState<Transaksi[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [struks, setStruks] = useState<Record<string, boolean>>({});
  const [printStatus, setPrintStatus] = useState<Record<string, "idle" | "loading" | "success" | "error">>({});
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = async () => {
    const data = await getAllTransaksi();
    setTransaksiList(data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: string) => {
    await deleteTransaksi(id);
    setConfirmDelete(null);
    load();
  };

  const toggleStruk = (id: string) => {
    setStruks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePrint = async (t: Transaksi) => {
    setPrintStatus(prev => ({ ...prev, [t.id]: "loading" }));
    try {
      const bytes = buildReceipt({
        namaWarung: "Kasir App",
        nomor: t.nomor,
        tanggal: new Date(t.createdAt).toLocaleString("id-ID"),
        items: t.items.map(i => ({ nama: i.nama, qty: i.qty, harga: i.harga, subtotal: i.harga * i.qty })),
        total: t.total,
        bayar: t.bayar,
        kembalian: t.kembalian,
      });
      await printBytes(bytes);
      setPrintStatus(prev => ({ ...prev, [t.id]: "success" }));
    } catch {
      setPrintStatus(prev => ({ ...prev, [t.id]: "error" }));
    }
  };

  const fmt = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  const fmtDate = (iso: string) => new Date(iso).toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const btSupported = isBluetoothSupported();

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-4 py-3 bg-white border-b border-gray-200">
        <h1 className="text-lg font-bold text-gray-800">Histori Transaksi</h1>
        <p className="text-xs text-gray-500">{transaksiList.length} transaksi tersimpan</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {transaksiList.length === 0 && (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 mb-2 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="text-sm">Belum ada transaksi</p>
          </div>
        )}

        {transaksiList.map(t => {
          const isOpen = expanded === t.id;
          const showStruk = struks[t.id] ?? false;
          const pStatus = printStatus[t.id] ?? "idle";

          return (
            <div key={t.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Header row */}
              <button className="w-full text-left px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors" onClick={() => setExpanded(isOpen ? null : t.id)}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">#{t.nomor}</span>
                    <span className="text-xs text-gray-400">{fmtDate(t.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-gray-800">{fmt(t.total)}</p>
                  <p className="text-xs text-gray-400">{t.items.length} item</p>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Expanded detail */}
              {isOpen && (
                <div className="px-4 pb-4 space-y-3 border-t border-gray-100">
                  {/* Items */}
                  <div className="mt-3 space-y-1">
                    {t.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm text-gray-700">
                        <span>
                          {item.nama} <span className="text-gray-400">×{item.qty}</span>
                        </span>
                        <span>{fmt(item.harga * item.qty)}</span>
                      </div>
                    ))}
                    <div className="border-t border-dashed border-gray-200 mt-1 pt-1 flex justify-between text-sm font-semibold text-gray-800">
                      <span>Total</span>
                      <span>{fmt(t.total)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Bayar</span>
                      <span>{fmt(t.bayar)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Kembalian</span>
                      <span>{fmt(t.kembalian)}</span>
                    </div>
                  </div>

                  {/* Struk preview */}
                  {showStruk && (
                    <div className="bg-gray-50 rounded-lg p-3 font-mono text-xs text-gray-700 whitespace-pre-wrap border border-gray-200">
                      {[
                        "================================",
                        "           KASIR APP           ",
                        "================================",
                        `Nota   : #${t.nomor}`,
                        `Tanggal: ${new Date(t.createdAt).toLocaleString("id-ID")}`,
                        "--------------------------------",
                        ...t.items.map(i => {
                          const sub = i.harga * i.qty;
                          const line1 = i.nama;
                          const line2 = `  ${i.qty} x ${fmt(i.harga).replace("Rp", "").trim()}`;
                          const subStr = fmt(sub).replace("Rp", "Rp ").trim();
                          return `${line1}\n${line2.padEnd(24)}${subStr.padStart(8)}`;
                        }),
                        "--------------------------------",
                        `${"Total".padEnd(24)}${fmt(t.total).replace("Rp", "Rp ").trim().padStart(8)}`,
                        `${"Bayar".padEnd(24)}${fmt(t.bayar).replace("Rp", "Rp ").trim().padStart(8)}`,
                        `${"Kembali".padEnd(24)}${fmt(t.kembalian).replace("Rp", "Rp ").trim().padStart(8)}`,
                        "================================",
                        "       Terima kasih! :)        ",
                        "================================",
                      ].join("\n")}
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => toggleStruk(t.id)} className="flex-1 text-xs py-2 px-3 rounded-lg border border-emerald-500 text-emerald-600 font-semibold hover:bg-emerald-50 transition-colors">
                      {showStruk ? "Sembunyikan Struk" : "Lihat Struk"}
                    </button>

                    {btSupported && (
                      <button
                        onClick={() => handlePrint(t)}
                        disabled={pStatus === "loading"}
                        className="flex-1 text-xs py-2 px-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                      >
                        {pStatus === "loading" ? "Mencetak..." : pStatus === "success" ? "Tercetak ✓" : pStatus === "error" ? "Gagal ✗" : "Cetak Struk"}
                      </button>
                    )}

                    <button onClick={() => setConfirmDelete(t.id)} className="text-xs py-2 px-3 rounded-lg border border-red-300 text-red-500 font-semibold hover:bg-red-50 transition-colors">
                      Hapus
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Confirm delete modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-xs shadow-xl">
            <h2 className="text-base font-bold text-gray-800 mb-2">Hapus Transaksi?</h2>
            <p className="text-sm text-gray-500 mb-5">Data transaksi ini akan dihapus permanen dan tidak bisa dipulihkan.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2 rounded-xl border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50">
                Batal
              </button>
              <button onClick={() => handleDelete(confirmDelete)} className="flex-1 py-2 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600">
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
