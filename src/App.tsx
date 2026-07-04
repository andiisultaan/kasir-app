import React, { useState } from "react";
import KasirPage from "./pages/KasirPage";
import MenuPage from "./pages/MenuPage";
import HistoriPage from "./pages/HistoriPage";

type Page = "kasir" | "menu" | "histori";

export default function App() {
  const [page, setPage] = useState<Page>("kasir");

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Top header - compact mobile */}
      <header className="bg-emerald-700 px-4 h-12 flex items-center shrink-0 shadow">
        <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center mr-2">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <p className="text-white font-bold text-sm">Kasir Nasi Kebuliy Abiy</p>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-hidden flex flex-col" style={{ height: "calc(100vh - 3rem - 4rem)" }}>
        {page === "kasir" ? (
          <KasirPage />
        ) : page === "menu" ? (
          <div className="w-full px-3 py-3 overflow-y-auto h-full">
            <MenuPage />
          </div>
        ) : (
          <div className="w-full h-full flex flex-col">
            <HistoriPage />
          </div>
        )}
      </main>

      {/* Bottom Tab Navigation */}
      <nav className="bg-white border-t border-gray-200 h-16 flex items-center shrink-0 safe-area-pb">
        <button onClick={() => setPage("kasir")} className={`flex-1 flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${page === "kasir" ? "text-emerald-600" : "text-gray-400"}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={page === "kasir" ? 2.5 : 1.8} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <span className={`text-xs font-semibold ${page === "kasir" ? "text-emerald-600" : "text-gray-400"}`}>Kasir</span>
          {page === "kasir" && <div className="absolute bottom-0 w-8 h-0.5 bg-emerald-600 rounded-full" />}
        </button>

        <button onClick={() => setPage("menu")} className={`flex-1 flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${page === "menu" ? "text-emerald-600" : "text-gray-400"}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={page === "menu" ? 2.5 : 1.8} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
          <span className={`text-xs font-semibold ${page === "menu" ? "text-emerald-600" : "text-gray-400"}`}>Menu</span>
        </button>

        <button onClick={() => setPage("histori")} className={`flex-1 flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${page === "histori" ? "text-emerald-600" : "text-gray-400"}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={page === "histori" ? 2.5 : 1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className={`text-xs font-semibold ${page === "histori" ? "text-emerald-600" : "text-gray-400"}`}>Histori</span>
        </button>
      </nav>
    </div>
  );
}
