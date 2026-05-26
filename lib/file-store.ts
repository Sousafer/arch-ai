// Module-level store for actual File objects (not serializable → can't live in Zustand)
const store = new Map<string, File>();

export const storeFile = (id: string, file: File) => store.set(id, file);
export const getStoredFile = (id: string) => store.get(id);
export const getAllStoredFiles = () => Array.from(store.values());
export const clearStoredFiles = () => store.clear();
