"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useSyncExternalStore,
} from "react";
import type { Design } from "./space";
import type { Shot } from "./capture";
import { items, shops } from "./catalog";
import { titles } from "./screens";
import { toast } from "sonner";
export const stocks = ["Mövcuddur", "Təsdiq gözləyir", "Stokda yoxdur"];
export const storeList = shops.map((name, i) => ({
  name,
  city: i === 1 ? "Abşeron" : "Bakı",
  address: ["Nərimanov", "Xırdalan", "Yasamal"][i],
  time: "10:00 – 19:00",
  phone: "+994 00 000 00 0" + i,
  delivery: "Bakı və Abşeron üzrə, qiymət razılaşma ilə",
  about: "Müasir evlər üçün mebel kolleksiyası.",
  email: "demo" + (i + 1) + "@example.com",
  notify: true,
  language: "Azərbaycan dili",
  role: "Mağaza sahibi",
  owner: "Demo istifadəçi",
}));
export type Product = (typeof items)[number] & {
  sid: number;
  code: string;
  delivery: string;
  warranty: string;
  desc: string;
  photos: string[];
  status: string;
  updated: string;
  colors: string[];
  variants?: { color: string; price: number; stock: string; updated: string }[];
};
const products: Product[] = items.map((x, i) => ({
  ...x,
  sid: shops.indexOf(x.shop),
  code: "MS-" + String(i + 1).padStart(3, "0"),
  delivery: "2–5 gün",
  warranty: "12 ay",
  desc:
    x.room +
    " üçün " +
    x.material.toLocaleLowerCase("az") +
    " materiallı " +
    x.type.toLocaleLowerCase("az") +
    ".",
  photos: [],
  status: "Aktiv",
  updated: "12.12.2026",
  colors: i === 0 ? ["Qoz", "Ağ", "Qara"] : [x.color],
  stock: i === 12 ? stocks[2] : x.stock,
}));
export function option(p: Product, color: string) {
  if (color === p.color || !p.colors.includes(color)) return p;
  const details = p.variants?.find((v) => v.color === color);
  const stock =
    p.id === 0 && color === "Ağ"
      ? stocks[2]
      : p.id === 0 && color === "Qara"
        ? stocks[1]
        : p.stock;
  return { ...p, color, stock, ...details };
}
export function options(p: Product) {
  return p.colors.map((color, index) => ({
    ...option(p, color),
    index,
    key: p.id + "-" + index,
  }));
}
type Reply = {
  text: string;
  price: number;
  stock: string;
  delivery: string;
  date: string;
};
export type Inquiry = {
  no: number;
  id: number;
  variant: string;
  question: string;
  note: string;
  date: string;
  reply?: Reply;
  closed?: boolean;
};
export const sample: Inquiry[] = [
  {
    no: 1024,
    id: 0,
    variant: "Qoz",
    question: "Stok və qiymət",
    note: "Çatdırılma mümkündür?",
    date: "13.12.2026",
  },
  {
    no: 1023,
    id: 0,
    variant: "Ağ",
    question: "Qiymət",
    note: "Son qiymət nə qədərdir?",
    date: "12.12.2026",
    reply: {
      stock: stocks[0],
      price: 490,
      delivery: "2–3 gün",
      text: "Bu rəng stokdadır. Çatdırılma mümkündür.",
      date: "13.12.2026",
    },
  },
];
export type CartLine = { id: number; color: string; quantity: number };
const initial = {
  products,
  stores: storeList,
  sid: 0,
  saved: [] as number[],
  compare: [] as number[],
  cart: [] as CartLine[],
  requests: sample,
  account: { name: "", email: "", active: false, notify: true },
  application: "",
  tickets: [] as string[],
};
type Data = typeof initial;
const key = "struktur-v2";
function read(): Data {
  try {
    const value = localStorage.getItem(key);
    if (value) return { ...initial, ...JSON.parse(value) };
    const old = JSON.parse(localStorage.getItem("struktur-v1") || "null");
    if (old)
      return {
        ...initial,
        saved: old.saved,
        compare: old.compare,
        requests: [
          ...old.requests.map((id: number, i: number) => ({
            ...sample[0],
            id,
            no: 1025 + i,
            variant: items[id].color,
            note: "",
          })),
          ...sample,
        ],
      };
  } catch {
    toast.error("Yerli məlumat oxunmadı.");
  }
  return initial;
}
export function go(path = "C01") {
  const hash = "#" + path;
  if (location.hash === hash) window.scrollTo(0, 0);
  else location.hash = hash;
}
function subscribe(run: () => void) {
  const update = () => {
    run();
    window.scrollTo(0, 0);
  };
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}
export function useModel() {
  const hash = useSyncExternalStore(
    subscribe,
    () => location.hash.slice(1),
    () => "",
  );
  const [code, arg, detail] = hash.split("/");
  const screen =
    code === "catalog" ? "C02" : code === "saved" ? "C05" : code || "C01";
  const [data, set] = useState(initial);
  const [ready, mark] = useState(false);
  const [scan, setScan] = useState<{
    design: Design;
    shots: Shot[];
    selected: number;
    brief: string;
  } | null>(null);
  const [room, setRoom] = useState({
    photo: "",
    references: [] as { url: string; wall: number; floor: number }[],
    brief: "",
    room: "Qonaq otağı",
    w: 360,
    d: 450,
    h: 280,
    budget: 2000,
    style: "Minimal",
    tone: "Təbii ağac",
    ids: [6, 7],
  });
  useEffect(() => {
    const sync = () => set(read());
    queueMicrotask(() => {
      sync();
      mark(true);
    });
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    document.title = (titles[screen] || "STRUKTUR") + " · STRUKTUR";
  }, [screen]);
  function save(patch: Partial<Data>) {
    const next = { ...data, ...patch };
    try {
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
      return true;
    } catch {
      toast.error("Yaddaşa yazılmadı. Daha kiçik şəkil seçin.");
      return false;
    }
  }
  function toggle(k: "saved" | "compare", id: number) {
    const ids = data[k],
      add = !ids.includes(id);
    if (k === "compare" && add && ids.length >= 3)
      return toast("Ən çox 3 məhsul müqayisə edə bilərsiniz.");
    if (save({ [k]: add ? [...ids, id] : ids.filter((x) => x !== id) }))
      toast(
        !add
          ? "Siyahıdan silindi"
          : k === "saved"
            ? "Seçilmişlərə əlavə edildi"
            : "Müqayisəyə əlavə edildi",
      );
  }
  const all = data.products.map((x) => ({
    ...x,
    shop: data.stores[x.sid].name,
  }));
  const live = all.filter((x) => x.status === "Aktiv");
  function updateCart(id: number, color: string, delta: number) {
    const current = data.cart.find(
      (line) => line.id === id && line.color === color,
    );
    const product = live.find(
      (item) => item.id === id && item.colors.includes(color),
    );
    if (delta > 0 && (!product || option(product, color).stock === stocks[2])) {
      toast.error("Bu variant stokda yoxdur.");
      return false;
    }
    const quantity = (current?.quantity ?? 0) + delta;
    if (quantity > 99) {
      toast("Maksimum miqdar 99 ədəddir.");
      return false;
    }
    const rest = data.cart.filter((line) => line !== current);
    return save({
      cart: current
        ? quantity <= 0
          ? rest
          : data.cart.map((line) =>
              line === current ? { ...line, quantity } : line,
            )
        : quantity > 0
          ? [...rest, { id, color, quantity }]
          : rest,
    });
  }
  const mine = all.filter((x) => x.sid === data.sid);
  const inbox = data.requests.filter((r) => mine.some((x) => x.id === r.id));
  return {
    data,
    ready,
    save,
    screen,
    arg,
    detail,
    all,
    live,
    mine,
    inbox,
    shop: data.stores[data.sid],
    toggle,
    updateCart,
    cartCount: data.cart.reduce((sum, line) => sum + line.quantity, 0),
    room,
    setRoom,
    scan,
    setScan,
  };
}
export const Context = createContext<ReturnType<typeof useModel> | null>(null);
export function useDemo() {
  const context = useContext(Context);
  if (!context) throw Error("Demo");
  return context;
}
export const date = () => new Date().toLocaleDateString("ru-RU");
