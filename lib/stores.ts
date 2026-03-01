const STORES_KEY = "flodly_stores";

export type LocalStore = {
  id: string;
  name: string;
  description: string;
  thumbnailUrl: string | null;
  createdAt: number;
};

function getStoresFromStorage(): LocalStore[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getStores(): LocalStore[] {
  return getStoresFromStorage().sort((a, b) => b.createdAt - a.createdAt);
}

export function getStoreById(id: string): LocalStore | null {
  return getStoresFromStorage().find((s) => s.id === id) ?? null;
}

export function addStore(store: Omit<LocalStore, "createdAt">): LocalStore {
  const list = getStoresFromStorage();
  const created: LocalStore = {
    ...store,
    createdAt: Date.now(),
  };
  list.push(created);
  localStorage.setItem(STORES_KEY, JSON.stringify(list));
  if (typeof window !== "undefined") window.dispatchEvent(new Event("flodly-stores-updated"));
  return created;
}

export function updateStore(id: string, updates: Partial<Pick<LocalStore, "name" | "description" | "thumbnailUrl">>): void {
  const list = getStoresFromStorage();
  const idx = list.findIndex((s) => s.id === id);
  if (idx === -1) return;
  list[idx] = { ...list[idx], ...updates };
  localStorage.setItem(STORES_KEY, JSON.stringify(list));
  if (typeof window !== "undefined") window.dispatchEvent(new Event("flodly-stores-updated"));
}

export function generateStoreId(): string {
  return `store_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}
