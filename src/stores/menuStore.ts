import { create } from "zustand";
import { MenuItem, getAllMenu, addMenu, updateMenu, deleteMenu } from "../db";

interface MenuState {
  items: MenuItem[];
  loading: boolean;
  fetchAll: () => Promise<void>;
  add: (data: Omit<MenuItem, "id" | "createdAt">) => Promise<void>;
  update: (item: MenuItem) => Promise<void>;
  remove: (id: string) => Promise<void>;
  toggleTersedia: (id: string) => Promise<void>;
}

export const useMenuStore = create<MenuState>((set, get) => ({
  items: [],
  loading: false,

  fetchAll: async () => {
    set({ loading: true });
    const items = await getAllMenu();
    set({ items, loading: false });
  },

  add: async data => {
    const item = await addMenu(data);
    set(state => ({ items: [...state.items, item] }));
  },

  update: async item => {
    await updateMenu(item);
    set(state => ({
      items: state.items.map(m => (m.id === item.id ? item : m)),
    }));
  },

  remove: async id => {
    await deleteMenu(id);
    set(state => ({ items: state.items.filter(m => m.id !== id) }));
  },

  toggleTersedia: async id => {
    const item = get().items.find(m => m.id === id);
    if (!item) return;
    const updated = { ...item, tersedia: !item.tersedia };
    await updateMenu(updated);
    set(state => ({
      items: state.items.map(m => (m.id === id ? updated : m)),
    }));
  },
}));
