import { create } from "zustand";
import { MenuItem, TransaksiItem } from "../db";

interface CartItem extends TransaksiItem {}

interface CartState {
  items: CartItem[];
  addItem: (menu: MenuItem) => void;
  removeItem: (menuId: string) => void;
  incrementQty: (menuId: string) => void;
  decrementQty: (menuId: string) => void;
  clearCart: () => void;
  total: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addItem: menu => {
    const existing = get().items.find(i => i.menuId === menu.id);
    if (existing) {
      set(state => ({
        items: state.items.map(i => (i.menuId === menu.id ? { ...i, qty: i.qty + 1, subtotal: (i.qty + 1) * i.harga } : i)),
      }));
    } else {
      set(state => ({
        items: [
          ...state.items,
          {
            menuId: menu.id,
            nama: menu.nama,
            harga: menu.harga,
            qty: 1,
            subtotal: menu.harga,
          },
        ],
      }));
    }
  },

  removeItem: menuId => {
    set(state => ({ items: state.items.filter(i => i.menuId !== menuId) }));
  },

  incrementQty: menuId => {
    set(state => ({
      items: state.items.map(i => (i.menuId === menuId ? { ...i, qty: i.qty + 1, subtotal: (i.qty + 1) * i.harga } : i)),
    }));
  },

  decrementQty: menuId => {
    const item = get().items.find(i => i.menuId === menuId);
    if (!item) return;
    if (item.qty <= 1) {
      set(state => ({ items: state.items.filter(i => i.menuId !== menuId) }));
    } else {
      set(state => ({
        items: state.items.map(i => (i.menuId === menuId ? { ...i, qty: i.qty - 1, subtotal: (i.qty - 1) * i.harga } : i)),
      }));
    }
  },

  clearCart: () => set({ items: [] }),

  total: () => get().items.reduce((sum, i) => sum + i.subtotal, 0),
}));
