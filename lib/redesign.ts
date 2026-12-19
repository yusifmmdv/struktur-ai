import {
  findSpace,
  piece,
  put,
  spawn,
  walls,
  floors,
  type Design,
  type Size,
} from "@/lib/space";

type Item = Size & { id: number; color: string; price: number; stock: string };
export type Palette = { wall: number; floor: number };
export const suggestions = [
  "Açıq palıd, krem divan və qoz masası",
  "İsti axşam işığı, yaşıl kreslo və kitab rəfi",
  "Minimal yataq otağı, açıq divarlar",
  "Dörd nəfərlik yemək masası və stullar",
];
const normalize = (s: string) =>
  s
    .toLocaleLowerCase("az")
    .replace(
      /[əıöüğşç]/g,
      (c) => ({ ə: "e", ı: "i", ö: "o", ü: "u", ğ: "g", ş: "s", ç: "c" })[c]!,
    );

// Sample broad bands, rejecting deep shadows, glare and isolated accents.
export function photoPalette(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
): Palette {
  function sample(start: number, end: number, palette: string[]) {
    const colors: number[][] = [];
    for (let y = Math.floor(start * height); y < end * height; y++)
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4,
          r = pixels[i],
          g = pixels[i + 1],
          b = pixels[i + 2];
        if (pixels[i + 3] > 120 && r + g + b > 120 && r + g + b < 755)
          colors.push([r, g, b]);
      }
    if (!colors.length) return 0;
    const median = [0, 1, 2].map(
      (i) =>
        colors.map((c) => c[i]).sort((a, b) => a - b)[
          Math.floor(colors.length / 2)
        ],
    );
    const distances = palette.map((hex) =>
      median.reduce(
        (s, n, i) =>
          s + (n - parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)) ** 2,
        0,
      ),
    );
    return distances.indexOf(Math.min(...distances));
  }
  return { wall: sample(0.1, 0.4, walls), floor: sample(0.78, 0.99, floors) };
}

type Slot = [id: number, x: number, z: number, angle: number];
const targets: Record<number, Slot> = {
  0: [0, 0, 0, 0],
  1: [1, 0, 0.28, 180],
  2: [2, 0.42, 0, -90],
  3: [3, -0.08, -0.24, 0],
  4: [4, 0.28, 0.07, -58],
  5: [5, 0, 0.42, 180],
  6: [6, -0.06, -0.36, 0],
  7: [7, -0.06, -0.03, 0],
  8: [8, -0.32, 0.09, 58],
  9: [9, -0.06, -0.26, 0],
  10: [10, -0.06, 0.03, 0],
  11: [11, 0.34, -0.43, 0],
  12: [12, -0.32, 0.14, 25],
};
export function redesign(
  base: Design,
  prompt: string,
  catalog: Item[],
  priority: number[] = [],
) {
  const q = normalize(prompt);
  const roomType = normalize(base.name);
  const style = /minimal|sade|az mebel/.test(q);
  const bedroom = /yataq|carpayi|mira/.test(q);
  const dining = /yemek|luna|nefer/.test(q);
  const office = /is otag|ofis/.test(q);
  const living = /divan|qonaq|kreslo|loft|cloud/.test(q);
  const kind = bedroom
    ? "bed"
    : dining
      ? "dining"
      : office
        ? "work"
        : living
          ? "living"
          : roomType.includes("yataq")
            ? "bed"
            : roomType.includes("yemek")
              ? "dining"
              : roomType.includes("is otag")
                ? "work"
                : "living";
  const green = /yasil|zeytun|oliva/.test(q);
  const dark = /tund|qara|qaranliq/.test(q);
  const bright = /aciq|isiqli|ag divar|skandinaviya/.test(q);
  const night = /gece/.test(q);
  const evening = /axsam|isti isiq/.test(q);
  const sofa = /kunc|loft/.test(q) ? 9 : 6;
  const table = /das masa|travertin|nora/.test(q) ? 10 : 7;
  const wishes: number[] = [];
  for (const [re, id] of [
    [/divan|cloud|loft/, sofa],
    [/kreslo|oliva|forma/, green ? 8 : 4],
    [/ref|kitab|alto/, 11],
    [/dolab|terra/, 2],
    [/komod|arka/, 5],
    [/masa|modo|nora/, kind === "dining" || kind === "work" ? 0 : table],
    [/stul|nova/, 1],
    [/yataq|mira/, 3],
  ] as const)
    if (re.test(q)) wishes.push(id);
  const preset =
    kind === "bed"
      ? [3, 2, 5, 8]
      : kind === "work"
        ? [0, 1, 11, 4]
        : kind === "dining"
          ? [0, 1, 5]
          : [sofa, table, green ? 8 : 4, 11];
  const keep = /mebelleri saxla|yerlesmeni saxla|yalniz reng/.test(q);
  const accent = /yasil divar/.test(q)
    ? 1
    : /mavi divar/.test(q)
      ? 2
      : /gil divar/.test(q)
        ? 3
        : dark
          ? 4
          : bright
            ? 5
            : /bej|krem/.test(q)
              ? 0
              : base.wall;
  let room: Design = {
    ...base,
    wall: accent,
    floor: dark ? 1 : bright ? 2 : /boz doseme/.test(q) ? 3 : base.floor,
    light: night ? 2 : evening ? 1 : /gunduz|isiqli/.test(q) ? 0 : base.light,
    decor: keep
      ? base.decor
      : !style &&
        kind === "living" &&
        base.w >= 400 &&
        base.d >= 340 &&
        base.h >= 245,
    objects: keep ? base.objects : [],
  };
  if (keep) return { room, skipped: [], recognized: true };
  const skipped: number[] = [];
  const chosen = [
    ...new Set([...priority, ...wishes, ...preset.slice(0, style ? 2 : 4)]),
  ];
  if (kind === "dining" && chosen.includes(1)) {
    const table = chosen.indexOf(0);
    if (table > 0) chosen.unshift(...chosen.splice(table, 1));
  }
  const slots: Slot[] = [];
  for (const id of chosen) {
    if (id === 1 && kind === "dining") {
      slots.push([1, 0, 0, 180], [1, 0, 0, 0]);
      if (!/iki nefer|2 nefer/.test(q))
        slots.push([1, 0, 0, 90], [1, 0, 0, -90]);
    } else slots.push(targets[id] || [id, 0, 0, 0]);
  }
  let spent = 0;
  const catalogById = new Map(catalog.map((item) => [item.id, item]));
  for (const [id, fx, fz, angle] of slots) {
    const item = catalogById.get(id);
    if (
      !item ||
      item.stock === "Stokda yoxdur" ||
      spent + item.price > base.budget
    ) {
      skipped.push(id);
      continue;
    }
    const target = piece(item, base.w * fx, base.d * fz, angle);
    if (id === 1 && kind === "dining") {
      const table = room.objects.find((o) => o.id === 0);
      if (!table) {
        skipped.push(id);
        continue;
      }
      const distance = (table.w + item.d) / 2 + 9;
      target.x = table.x - Math.sin((angle * Math.PI) / 180) * distance;
      target.z = table.z - Math.cos((angle * Math.PI) / 180) * distance;
    }
    if ([6, 9].includes(id) && /yasil divan|zeytun divan/.test(q))
      target.fabric = "#747856";
    if ([6, 9].includes(id) && /mavi divan/.test(q)) target.fabric = "#455969";
    if ([6, 9].includes(id) && /boz divan/.test(q)) target.fabric = "#868784";
    const free = findSpace(room, target);
    if (!free) {
      skipped.push(id);
      continue;
    }
    const trial = put(room, free);
    if (!spawn(trial)) {
      skipped.push(id);
      continue;
    }
    room = trial;
    spent += item.price;
  }
  const recognized = !!(
    wishes.length ||
    bright ||
    dark ||
    evening ||
    night ||
    green ||
    style ||
    /modern|muasir/.test(q) ||
    bedroom ||
    dining ||
    living ||
    office ||
    accent !== base.wall ||
    room.light !== base.light ||
    room.floor !== base.floor
  );
  return { room, skipped, recognized };
}
