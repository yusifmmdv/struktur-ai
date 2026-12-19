export const categories = ["Masa", "Stul", "Dolab", "Yataq", "Kreslo", "Divan"];
export const shops = ["Forma Home", "Nord Mebel", "Casa Bakı"];
const rows: [
  string,
  string,
  number,
  number,
  number,
  number,
  string,
  string,
  number,
  number,
  string,
][] = [
  ["Luna", "Masa", 490, 120, 120, 74, "Qoz", "Ağac", 0, 0, "Yemək"],
  ["Nova", "Stul", 135, 46, 51, 81, "Bej", "Ağac", 1, 1, "Yemək"],
  ["Terra", "Dolab", 890, 160, 60, 215, "Palıd", "MDF", 2, 2, "Yataq"],
  ["Mira", "Yataq", 970, 180, 210, 95, "Bej", "Parça", 0, 3, "Yataq"],
  ["Forma", "Kreslo", 580, 78, 80, 86, "Konyak", "Dəri", 1, 5, "Qonaq"],
  ["Arka", "Komod", 450, 135, 45, 80, "Palıd", "MDF", 2, 7, "Qonaq"],
  ["Cloud", "Divan", 1490, 230, 97, 78, "Krem", "Parça", 0, 4, "Qonaq"],
  ["Modo", "Masa", 390, 115, 62, 37, "Qoz", "Ağac", 1, 6, "Qonaq"],
  ["Oliva", "Kreslo", 640, 84, 78, 72, "Yaşıl", "Parça", 2, 8, "Qonaq"],
  ["Loft", "Divan", 1890, 280, 160, 82, "Bej", "Parça", 1, 9, "Qonaq"],
  ["Nora", "Masa", 340, 90, 90, 34, "Krem", "Daş", 0, 10, "Qonaq"],
  ["Alto", "Rəf", 720, 100, 35, 185, "Qoz", "Ağac", 2, 11, "İş"],
  ["Otto", "Puf", 190, 60, 60, 39, "Kərpic", "Parça", 0, 12, "Qonaq"],
];
export const items = rows.map(
  ([name, type, price, w, d, h, color, material, shop, pic, room], id) => ({
    id,
    name: name + " · " + type,
    type,
    price,
    w,
    d,
    h,
    color,
    material,
    shop: shops[shop],
    pic,
    room: room + " otağı",
    size: [w, d, h].join(" × ") + " sm",
    stock: id % 4 === 3 ? "Təsdiq gözləyir" : "Mövcuddur",
  }),
);
export const filters = {
  type: "Kateqoriya",
  room: "Otaq növü",
  price: "Maksimum qiymət, ₼",
  color: "Rəng",
  material: "Material",
  w: "En, sm",
  h: "Hündürlük, sm",
  d: "Dərinlik, sm",
  shop: "Mağaza",
  stock: "Mövcudluq",
};
export type Filter = Partial<Record<keyof typeof filters, string>>;
export const keys = Object.keys(filters) as (keyof Filter)[];
