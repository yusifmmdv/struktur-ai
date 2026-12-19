// World coordinates in cm, origin at the centre of the floor. Positive Z faces the viewer.
export type Size = { w: number; d: number; h: number };
export type Piece = Size & {
  key: string;
  id: number;
  color: string;
  x: number;
  z: number;
  angle: number;
  fabric?: string;
};
export type Design = Size & {
  name: string;
  wall: number;
  floor: number;
  light: number;
  budget: number;
  objects: Piece[];
  decor: boolean;
};
export const walls = [
  "#efe7d8",
  "#c8c7b0",
  "#b6c2c6",
  "#d5af98",
  "#5d6563",
  "#f8f7f3",
];
export const floors = ["#ca9f74", "#905637", "#e0c6a4", "#b5afa7"];
export const radians = (deg: number) => (deg * Math.PI) / 180;
export function extent(p: Piece) {
  const a = radians(p.angle),
    c = Math.abs(Math.cos(a)),
    s = Math.abs(Math.sin(a));
  return [(c * p.w + s * p.d) / 2, (s * p.w + c * p.d) / 2];
}
// Separating-axis test for rotated furniture footprints.
export function overlaps(a: Piece, b: Piece) {
  for (const base of [a.angle, b.angle]) {
    for (const angle of [base, base + 90]) {
      const axis = radians(angle),
        dx = b.x - a.x,
        dz = b.z - a.z;
      const radius = (p: Piece) => {
        const t = axis - radians(p.angle);
        return (Math.abs(Math.cos(t)) * p.w + Math.abs(Math.sin(t)) * p.d) / 2;
      };
      if (
        Math.abs(dx * Math.cos(axis) - dz * Math.sin(axis)) >=
        radius(a) + radius(b) - 1e-6
      )
        return false;
    }
  }
  return true;
}
export function fixtures({ w, d, decor }: Design): Piece[] {
  if (!decor) return [];
  const base = { id: -1, color: "", angle: 0, h: 100 };
  return [
    { ...base, key: "plant", x: -w * 0.398, z: -d * 0.365, w: 42, d: 42 },
    { ...base, key: "console", x: w / 2 - 18, z: 0, w: 36, d: d * 0.58 },
  ];
}
export function valid(room: Design, p: Piece) {
  const [w, d] = extent(p);
  return (
    p.h <= room.h &&
    Math.abs(p.x) + w <= room.w / 2 + 0.001 &&
    Math.abs(p.z) + d <= room.d / 2 + 0.001 &&
    !fixtures(room).some((b) => overlaps(b, p)) &&
    !room.objects.some((b) => b.key !== p.key && overlaps(b, p))
  );
}
export function place(room: Design, p: Piece, x: number, z: number) {
  const [w, d] = extent(p);
  const clamp = (v: number, limit: number) =>
    Math.max(-limit, Math.min(limit, Math.round(v)));
  const next = {
    ...p,
    x: clamp(x, room.w / 2 - w),
    z: clamp(z, room.d / 2 - d),
  };
  return valid(room, next) ? next : null;
}
export function findSpace(room: Design, p: Piece) {
  for (const angle of [p.angle, (p.angle + 90) % 360]) {
    const piece = { ...p, angle },
      [w, d] = extent(piece);
    if (w * 2 > room.w + 0.001 || d * 2 > room.d + 0.001 || piece.h > room.h)
      continue;
    const near = place(room, piece, p.x, p.z);
    if (near) return near;
    const step = Math.max(5, Math.max(room.w, room.d) / 90);
    let best: Piece | null = null,
      dist = Infinity;
    for (let z = -room.d / 2 + d; z <= room.d / 2 - d + step; z += step) {
      for (let x = -room.w / 2 + w; x <= room.w / 2 - w + step; x += step) {
        const r = (x - p.x) ** 2 + (z - p.z) ** 2;
        if (r >= dist) continue;
        const free = place(room, piece, x, z);
        if (free) {
          best = free;
          dist = r;
        }
      }
    }
    if (best) return best;
  }
  return null;
}
// Designs are immutable snapshots. Cache the rotated collision planes once per
// snapshot so joystick movement never rebuilds the obstacle list.
function obstacles(room: Design) {
  return [...room.objects, ...fixtures(room)].map((p) => {
    const t = radians(p.angle);
    return {
      x: p.x,
      z: p.z,
      c: Math.cos(t),
      s: Math.sin(t),
      halfW: p.w / 2 + 17,
      halfD: p.d / 2 + 17,
    };
  });
}
const navigation = new WeakMap<Design, ReturnType<typeof obstacles>>();
export function canWalk(room: Design, x: number, z: number) {
  if (Math.abs(x) + 17 > room.w / 2 || Math.abs(z) + 17 > room.d / 2)
    return false;
  let blocks = navigation.get(room);
  if (!blocks) {
    blocks = obstacles(room);
    navigation.set(room, blocks);
  }
  for (const p of blocks) {
    const dx = x - p.x,
      dz = z - p.z;
    if (
      Math.abs(dx * p.c - dz * p.s) < p.halfW &&
      Math.abs(dx * p.s + dz * p.c) < p.halfD
    )
      return false;
  }
  return true;
}
export function spawn(room: Design) {
  for (let z = room.d / 2 - 24; z >= -room.d / 2 + 17; z -= 12)
    for (let x = 0; x <= room.w / 2 - 17; x += 12)
      for (const sign of [1, -1])
        if (canWalk(room, x * sign, z)) return { x: x * sign, z };
  return null;
}
export function piece(
  x: Size & { id: number; color: string },
  pos = 0,
  z = 0,
  angle = 0,
): Piece {
  return {
    id: x.id,
    key: crypto.randomUUID(),
    w: x.w,
    h: x.h,
    d: x.d,
    color: x.color,
    x: pos,
    z,
    angle,
  };
}
export function put(room: Design, p: Piece): Design {
  return {
    ...room,
    objects: room.objects.some((x) => x.key === p.key)
      ? room.objects.map((x) => (x.key === p.key ? p : x))
      : [...room.objects, p],
  };
}
