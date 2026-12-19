import { create } from "zustand";
import { findSpace, piece, put, type Design, type Piece } from "@/lib/space";
import type { Product } from "@/lib/demo";

export const blank: Design = {
  name: "Qonaq otağı",
  w: 520,
  d: 410,
  h: 290,
  budget: 4000,
  light: 0,
  wall: 0,
  floor: 0,
  decor: false,
  objects: [],
};
export function example(products: Product[]) {
  let room = { ...blank, decor: true };
  for (const [id, x, z, angle] of [
    [6, -32, -139, 0],
    [7, -32, -17, 0],
    [4, 155, -7, -63],
    [11, 175, -176, 0],
    [12, -170, 50, 25],
  ]) {
    const item = products.find((a) => a.id === id);
    if (!item) continue;
    const p = findSpace(room, piece(item, x, z, angle));
    if (p) room = put(room, p);
  }
  return room;
}
export type Mode = "3D" | "2D" | "Gəzinti";
type Store = {
  room: Design;
  past: Design[];
  future: Design[];
  selected: string;
  mode: Mode;
  preview: Piece | null;
  invalid: boolean;
  load: (room: Design) => void;
  commit: (room: Design, selected?: string) => void;
  undo: () => void;
  redo: () => void;
};
export const useStudio = create<Store>((set) => ({
  room: blank,
  past: [],
  future: [],
  selected: "",
  mode: "3D",
  preview: null,
  invalid: false,
  load: (room) =>
    set({
      room,
      past: [],
      future: [],
      selected: "",
      preview: null,
      invalid: false,
    }),
  commit: (room, selected) =>
    set((s) => ({
      room,
      past: [...s.past.slice(-49), s.room],
      future: [],
      selected: selected ?? s.selected,
      preview: null,
      invalid: false,
    })),
  undo: () =>
    set((s) =>
      s.past.length
        ? {
            room: s.past.at(-1)!,
            past: s.past.slice(0, -1),
            future: [s.room, ...s.future],
            selected: "",
            preview: null,
            invalid: false,
          }
        : s,
    ),
  redo: () =>
    set((s) =>
      s.future.length
        ? {
            room: s.future[0],
            past: [...s.past, s.room],
            future: s.future.slice(1),
            selected: "",
            preview: null,
            invalid: false,
          }
        : s,
    ),
}));
export const select = (key: string) => useStudio.setState({ selected: key });
export function finishDrag(cancel = false) {
  const { preview, room, invalid, commit } = useStudio.getState();
  if (preview && !cancel && !invalid) commit(put(room, preview));
  else useStudio.setState({ preview: null, invalid: false });
}
export type Saved = { id: string; room: Design; modified: number };
export async function projects(record?: Saved): Promise<Saved[]> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("struktur-studio", 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore("designs", { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return new Promise((resolve, reject) => {
    const tx = db.transaction("designs", record ? "readwrite" : "readonly");
    const store = tx.objectStore("designs");
    if (record) store.put(record);
    const result = store.getAll();
    tx.oncomplete = () => {
      db.close();
      resolve(
        (result.result as Saved[]).sort((a, b) => b.modified - a.modified),
      );
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error);
    };
  });
}
