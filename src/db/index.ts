import { openDB, DBSchema, IDBPDatabase } from "idb";
import { v4 as uuidv4 } from "uuid";

export type Kategori = "makanan" | "minuman" | "lainnya";

export interface MenuItem {
  id: string;
  nama: string;
  harga: number;
  kategori: Kategori;
  tersedia: boolean;
  createdAt: string;
  gambar?: string; // base64 data URL, opsional
}

export interface TransaksiItem {
  menuId: string;
  nama: string;
  harga: number;
  qty: number;
  subtotal: number;
}

export interface Transaksi {
  id: string;
  nomor: string;
  items: TransaksiItem[];
  total: number;
  bayar: number;
  kembalian: number;
  createdAt: string;
}

interface KasirDB extends DBSchema {
  menu: {
    key: string;
    value: MenuItem;
  };
  transaksi: {
    key: string;
    value: Transaksi;
  };
}

let dbInstance: IDBPDatabase<KasirDB> | null = null;

async function getDB(): Promise<IDBPDatabase<KasirDB>> {
  if (dbInstance) return dbInstance;
  dbInstance = await openDB<KasirDB>("kasir-db", 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("menu")) {
        db.createObjectStore("menu", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("transaksi")) {
        db.createObjectStore("transaksi", { keyPath: "id" });
      }
    },
  });
  return dbInstance;
}

// ── Menu ──────────────────────────────────────────────────────────────────────

export async function getAllMenu(): Promise<MenuItem[]> {
  const db = await getDB();
  return db.getAll("menu");
}

export async function addMenu(data: Omit<MenuItem, "id" | "createdAt">): Promise<MenuItem> {
  const db = await getDB();
  const item: MenuItem = {
    ...data,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  await db.add("menu", item);
  return item;
}

export async function updateMenu(item: MenuItem): Promise<void> {
  const db = await getDB();
  await db.put("menu", item);
}

export async function deleteMenu(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("menu", id);
}

// ── Transaksi ─────────────────────────────────────────────────────────────────

async function generateNomor(): Promise<string> {
  const db = await getDB();
  const all = await db.getAll("transaksi");
  const today = new Date();
  const pad = (n: number) => n.toString().padStart(2, "0");
  const dateStr = today.getFullYear().toString() + pad(today.getMonth() + 1) + pad(today.getDate());

  const todayPrefix = `TRX-${dateStr}-`;
  const todayCount = all.filter(t => t.nomor.startsWith(todayPrefix)).length;
  const seq = (todayCount + 1).toString().padStart(3, "0");
  return `${todayPrefix}${seq}`;
}

export async function saveTransaksi(data: Omit<Transaksi, "id" | "nomor" | "createdAt">): Promise<Transaksi> {
  const db = await getDB();
  const nomor = await generateNomor();
  const transaksi: Transaksi = {
    ...data,
    id: uuidv4(),
    nomor,
    createdAt: new Date().toISOString(),
  };
  await db.add("transaksi", transaksi);
  return transaksi;
}

export async function getAllTransaksi(): Promise<Transaksi[]> {
  const db = await getDB();
  const all = await db.getAll("transaksi");
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteTransaksi(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("transaksi", id);
}
