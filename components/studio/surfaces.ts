import { compact, textureRoot } from "./quality";
import * as T from "three";
import { invalidate } from "@react-three/fiber";

// Reuse the same GPU textures for every piece, including copies and palette changes.
const cache = new Map<string, T.Texture>();
function tile(file: string) {
  const existing = cache.get(file);
  if (existing) return existing;
  const t = new T.TextureLoader().load(textureRoot + file + ".jpg", () =>
    invalidate(),
  );
  t.wrapS = t.wrapT = T.RepeatWrapping;
  if (!file.endsWith("-normal")) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = compact ? 2 : 4;
  cache.set(file, t);
  return t;
}

const periods: Record<string, number> = {
  p: 285,
  w: 105,
  f: 41,
  b: 64,
  v: 110,
  m: 150,
};
export function projectUV(g: T.BufferGeometry, kind: string) {
  const scale = periods[kind];
  if (!scale) return;
  const { position: p, uv } = g.attributes;
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1);
    c.fromBufferAttribute(p, i + 2);
    b.sub(a).cross(c.sub(a));
    const x = Math.abs(b.x),
      y = Math.abs(b.y),
      z = Math.abs(b.z);
    for (let j = i; j < i + 3; j++) {
      const u = x > y && x > z ? p.getZ(j) : p.getX(j);
      const v = y > Math.max(x, z) ? p.getZ(j) : p.getY(j);
      uv.setXY(j, u / scale, v / scale);
    }
  }
}
export function surface(key: string, pattern: (s: string) => T.Texture) {
  const k = key[0],
    color = new T.Color(k === "#" ? key : key.slice(1));
  if (k === "l") return new T.MeshBasicMaterial({ color });
  const props: T.MeshStandardMaterialParameters = { color, roughness: 0.82 };
  function relief(name: string, strength: number) {
    props.normalMap = tile(name + "-normal");
    props.normalScale = new T.Vector2(strength, strength);
  }
  function tint(name: string, r: number, g: number, b: number) {
    props.map = tile(name);
    color.multiply(new T.Color(r, g, b));
  }
  switch (k) {
    case "p":
      tint("floor", 3, 4.4, 7);
      relief("floor", 1);
      props.roughness = 0.48;
      break;
    case "w":
    case "v":
      if (color.r > 0.42) tint("oak", 2.7, 4.3, 8);
      else tint("walnut", 5.8, 5.5, 5.4);
      props.roughness = 0.39;
      break;
    case "b":
      tint("leather", 11, 32, 118);
      relief("leather", 0.58);
      props.roughness = 0.4;
      break;
    case "f":
      props.map = pattern("f");
      relief("boucle", 0.53);
      props.roughness = 0.97;
      break;
    case "m":
      if (!compact) relief("plaster", 0.4);
      break;
    case "r":
      props.map = pattern("r");
      relief("boucle", 1);
      break;
    case "a":
      props.map = pattern("a");
      break;
    case "e":
      props.side = T.DoubleSide;
      break;
    case "g":
      props.metalness = 0.7;
      props.roughness = 0.27;
      break;
  }
  return new T.MeshStandardMaterial(props);
}
