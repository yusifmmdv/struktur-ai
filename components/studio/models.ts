import { compact } from "./quality";
import { surface, projectUV } from "./surfaces";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { walls, floors, type Design, type Piece } from "@/lib/space";
type Point = [number, number, number];
const black = "#30281f",
  oak = "w#c89460",
  dark = "w#674630",
  cream = "f#fff4df",
  olive = "f#858258",
  tan = "f#a75c31";
function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const textures = new Map<string, T.CanvasTexture>();
function texture(type: string) {
  const cached = textures.get(type);
  if (cached) return cached;
  const n = 512,
    canvas = document.createElement("canvas");
  canvas.width = canvas.height = n;
  const ctx = canvas.getContext("2d")!,
    rng = random(43);
  ctx.fillStyle = "#fafafa";
  ctx.fillRect(0, 0, n, n);
  if (type === "f") {
    ctx.fillStyle = "#e9e6e1";
    ctx.fillRect(0, 0, n, n);
    for (let i = 0; i < (compact ? 17000 : 72000); i++) {
      ctx.fillStyle = rng() > 0.4 ? "#fffdf9aa" : "#624c3744";
      ctx.fillRect(rng() * n, rng() * n, rng() * 3 + 1, rng() * 2 + 1);
    }
  } else if (type === "r") {
    for (let i = 0; i < 6; i++) {
      ctx.lineWidth = i === 1 ? 8 : 2;
      ctx.strokeStyle = "#82684c70";
      ctx.strokeRect(i * 7, i * 7, n - i * 14, n - i * 14);
    }
    for (let i = 36; i < n - 36; i += 22)
      for (let j = 36; j < n - 36; j += 22) {
        ctx.strokeStyle = "#89785d33";
        ctx.beginPath();
        ctx.moveTo(i - 9, j);
        ctx.lineTo(i, j + 9);
        ctx.lineTo(i + 9, j);
        ctx.stroke();
      }
  } else if (type === "a") {
    ctx.fillStyle = "#e5ceac";
    ctx.fillRect(0, 0, n, n);
    ctx.fillStyle = "#a85b34";
    ctx.beginPath();
    ctx.arc(235, 212, 161, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#292722";
    ctx.fillRect(0, 270, 512, 243);
    ctx.fillStyle = "#f6ead3";
    ctx.beginPath();
    ctx.arc(395, 510, 215, 0, 7);
    ctx.fill();
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = "#67422e";
      ctx.fillRect(65 + i * 8, 117, 3, 292);
    }
  } else if (type === "s") {
    const g = ctx.createRadialGradient(256, 256, 0, 256, 256, 253);
    g.addColorStop(0, "#170e08a8");
    g.addColorStop(0.65, "#170e0850");
    g.addColorStop(1, "#170e0800");
    ctx.clearRect(0, 0, n, n);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, n, n);
  }
  if (type !== "s") {
    const pixels = ctx.getImageData(0, 0, n, n);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const k = (rng() - 0.6) * (type === "r" ? 55 : 18);
      for (let c = 0; c < 3; c++) pixels.data[i + c] += k;
    }
    ctx.putImageData(pixels, 0, 0);
  }
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  if (type === "f") t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  textures.set(type, t);
  return t;
}
// RoundedBoxGeometry concentrates vertices on the bevel. Upholstery and bent
// timber need vertices through the broad faces as well, including the centre.
function softBox(
  w: number,
  h: number,
  d: number,
  r: number,
  nx: number,
  ny: number,
  nz: number,
) {
  const g = new T.BoxGeometry(w, h, d, nx, ny, nz);
  const pos = g.attributes.position,
    normal = g.attributes.normal;
  const limit = new T.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
  const corner = new T.Vector3(),
    point = new T.Vector3(),
    direction = new T.Vector3();
  for (let i = 0; i < pos.count; i++) {
    point.fromBufferAttribute(pos, i);
    corner.set(
      T.MathUtils.clamp(point.x, -limit.x, limit.x),
      T.MathUtils.clamp(point.y, -limit.y, limit.y),
      T.MathUtils.clamp(point.z, -limit.z, limit.z),
    );
    direction.subVectors(point, corner).normalize();
    point.copy(corner).addScaledVector(direction, r);
    pos.setXYZ(i, point.x, point.y, point.z);
    normal.setXYZ(i, direction.x, direction.y, direction.z);
  }
  return g;
}
class Builder {
  parts = new Map<string, T.BufferGeometry[]>();
  add(
    g: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const geo = g.index ? g.toNonIndexed() : g;
    projectUV(geo, c[0]);
    if (rx) geo.rotateX(rx);
    if (ry) geo.rotateY(ry);
    if (rz) geo.rotateZ(rz);
    geo.translate(x, y, z);
    if (!this.parts.has(c)) this.parts.set(c, []);
    this.parts.get(c)!.push(geo);
  }
  box(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    this.add(
      r
        ? new RoundedBoxGeometry(w, h, d, r > 4 ? (compact ? 2 : 3) : 1, r)
        : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    );
  }
  cyl(
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    b = r,
    scale = 1,
  ) {
    this.add(
      new T.CylinderGeometry(
        r,
        b,
        h,
        r > 7 ? (compact ? 24 : 48) : compact ? 7 : 12,
      ).scale(1, 1, scale),
      c,
      x,
      y,
      z,
    );
  }
  rod(c: string, a: Point, b: Point, r: number) {
    const from = new T.Vector3(...a),
      to = new T.Vector3(...b),
      mid = from.clone().lerp(to, 0.5);
    const g = new T.CylinderGeometry(
      r,
      r,
      from.distanceTo(to),
      compact ? 6 : 9,
    );
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        to.sub(from).normalize(),
      ),
    );
    this.add(g, c, mid.x, mid.y, mid.z);
  }
  // Slight crown and edge compression give cushions a sewn, filled profile.
  cushion(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r: number,
    rx = 0,
    ry = 0,
    rz = 0,
    puff = 1.5,
  ) {
    const pillow = puff > 3 && d < 22;
    const steps = compact ? 6 : 12;
    const g = softBox(w, h, d, r, steps, steps, steps);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = (p.getX(i) * 2) / w,
        v = (p.getY(i) * 2) / h,
        t = (p.getZ(i) * 2) / d;
      const wx = 1 - u * u,
        wy = 1 - v * v,
        wz = 1 - t * t;
      const edge = pillow ? Math.abs(u * v) ** 2 : 0;
      const crease = pillow
        ? Math.cos(15 * u + 2 * v) * Math.abs(v) ** 4 * 0.55
        : 0;
      p.setXYZ(
        i,
        p.getX(i) + u * (puff * 0.32 * wy * wz + edge * 3.8),
        p.getY(i) + v * (puff * 0.79 * wx * wz + edge * 3.8),
        p.getZ(i) + t * (puff * wx * wy + crease - edge * 2),
      );
    }
    // Preserve rounded box normals across the patch boundaries.
    const normal = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const u = (p.getX(i) * 2) / w,
        v = (p.getY(i) * 2) / h,
        t = (p.getZ(i) * 2) / d;
      const n = new T.Vector3().fromBufferAttribute(normal, i);
      n.add(
        new T.Vector3(u / w, v / h, t / d).multiplyScalar(puff * 2.8),
      ).normalize();
      normal.setXYZ(i, n.x, n.y, n.z);
    }
    this.add(g, c, x, y, z, rx, ry, rz);
  }
  curve(c: string, pts: Point[], radius: number, closed = false) {
    const path = new T.CatmullRomCurve3(
      pts.map((p) => new T.Vector3(...p)),
      closed,
    );
    this.add(
      new T.TubeGeometry(
        path,
        pts.length * (compact ? 2 : 4),
        radius,
        compact ? 6 : 10,
        closed,
      ),
      c,
      0,
      0,
      0,
    );
  }
  piping(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    r: number,
  ) {
    const pts: Point[] = [];
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      for (let j = 0; j <= 5; j++) {
        const t = a + (Math.PI * j) / 10;
        pts.push([
          x + Math.sign(Math.cos(a + 0.5)) * (w / 2 - r) + r * Math.cos(t),
          y,
          z + Math.sign(Math.sin(a + 0.5)) * (d / 2 - r) + r * Math.sin(t),
        ]);
      }
    }
    this.curve(color, pts, 0.24, true);
  }
  build() {
    const group = new T.Group();
    for (const [key, parts] of this.parts) {
      const kind = key[0],
        material = surface(key, texture);
      const geometry = mergeGeometries(parts);
      if (kind === "f" || kind === "b") {
        const { normal, position } = geometry.attributes;
        const colors = new Float32Array(normal.count * 3);
        for (let i = 0; i < normal.count; i++) {
          const down = Math.max(0, -normal.getY(i));
          const nearGround = Math.max(0, 1 - position.getY(i) / 14);
          const brightness = 1 - down * 0.29 - nearGround * 0.17;
          colors.fill(brightness, i * 3, i * 3 + 3);
        }
        geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
        material.vertexColors = true;
      }
      const mesh = new T.Mesh(geometry, material);
      mesh.castShadow = kind !== "l" && !(compact && kind === "e");
      mesh.receiveShadow = kind !== "l";
      group.add(mesh);
    }
    return group;
  }
}
function books(b: Builder, x: number, y: number, z: number) {
  for (let i = 0; i < 3; i++)
    b.box(
      ["#7a462b", "#e1c9ad", "#444038"][i],
      x,
      y + i * 3 + 1.5,
      z,
      24,
      3,
      16,
      0.4,
      0,
      i * 0.11,
    );
}
function vase(b: Builder, x: number, y: number, z: number, r: number) {
  b.add(
    new T.SphereGeometry(r, 22, 16).scale(1, 1.2, 1),
    "#d6b99b",
    x,
    y + r,
    z,
  );
  b.cyl("#dbc19f", x, y + r * 2, z, r * 0.36, r * 0.65, r * 0.42);
}
export function model(p: Piece) {
  const b = new Builder(),
    box = b.box.bind(b),
    pad = b.cushion.bind(b),
    cyl = b.cyl.bind(b),
    rod = b.rod.bind(b);
  const cloth = (base: string) => (p.fabric ? "f" + p.fabric : base);
  const wood =
    p.color === "Ağ" ? "w#f4eee5" : p.color === "Qara" ? "w#272420" : dark;
  const legs = (w: number, d: number, h: number, r: number, c = dark) => {
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        rod(c, [i * w, 0, j * d], [i * (w - 2), h, j * (d - 2)], r);
  };
  switch (p.id) {
    case 0:
      cyl(wood, 0, 72, 0, 60, 4);
      cyl(wood, 0, 35, 0, 21, 70);
      for (let i = 0; i < 44; i++) {
        const t = (i * Math.PI) / 22;
        rod(
          wood,
          [21 * Math.sin(t), 1, 21 * Math.cos(t)],
          [21 * Math.sin(t), 70, 21 * Math.cos(t)],
          1.1,
        );
      }
      break;
    case 1: {
      legs(21, 22, 43, 1.8, oak);
      pad(cloth(cream), 0, 45, 0, 46, 7, 45, 3.5);
      box(oak, 0, 39, 0, 43, 5, 41, 1);
      for (const sign of [-1, 1])
        rod(oak, [sign * 20, 26, -21], [sign * 20, 26, 21], 1.1);
      const back = softBox(45, 21, 4, 2, 16, 6, 4);
      const pv = back.attributes.position;
      for (let i = 0; i < pv.count; i++) {
        const u = pv.getX(i) / 22.5;
        pv.setZ(i, pv.getZ(i) + 4 * u * u);
      }
      back.computeVertexNormals();
      b.add(back, oak, 0, 70, -22, -0.13);
      for (const i of [-1, 1])
        rod(oak, [i * 18, 40, -18], [i * 18, 74, -23], 1.8);
      break;
    }
    case 2:
    case 5: {
      const tall = p.id === 2,
        w = tall ? 160 : 135,
        h = tall ? 215 : 80;
      const lower = tall ? 17 : 6,
        height = h - lower,
        mid = lower + height / 2;
      if (tall) legs(74, 25, 18, 2.3, oak);
      else box(dark, 0, 3, 0, w - 7, 6, 47, 1);
      box(oak, 0, mid, -2, w, height, 52, 1);
      box(dark, 0, mid, 24, w - 2, height - 3, 2);
      for (let i = -1; i <= 1; i++) {
        box(
          oak,
          (i * (w - 3)) / 3,
          mid,
          26,
          (w - 3) / 3 - 0.7,
          height - 3,
          3,
          0.5,
        );
        if (tall && i !== 1)
          box(dark, (i * (w - 3)) / 3 + 21, mid, 29, 1.8, 28, 3, 0.7);
      }
      if (!tall)
        for (let j = -30; j <= 30; j++)
          box(oak, j * 2.15, mid, 28, 1.55, height - 4, 2, 0.65);
      break;
    }
    case 3:
      for (const x of [-1, 1])
        for (const z of [-1, 1]) cyl(dark, x * 79, 3, z * 94, 5, 6);
      box("f#c4ab90", 0, 17, 0, 176, 25, 202, 6);
      box("f#b39c81", 0, 47, -99, 180, 94, 14, 6);
      box(cream, 0, 34, 2, 178, 27, 199, 10);
      for (const [start, depth, height, color] of [
        [-48, 152, 55, "f#fbf5eb"],
        [20, 86, 59, "f#c8ad90"],
      ] as const) {
        const blanket = new T.PlaneGeometry(
          216,
          depth,
          compact ? 24 : 48,
          compact ? 14 : 32,
        );
        const pos = blanket.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i),
            z = start + depth / 2 - pos.getY(i);
          const fold = Math.max(0, Math.abs(x) - 84);
          const ripple =
            Math.sin(x * 0.31 + z * 0.04) + 0.5 * Math.cos(x * 0.56 - z * 0.08);
          pos.setXYZ(
            i,
            Math.sign(x) *
              (Math.min(84, Math.abs(x)) +
                7 * Math.tanh(fold / 7) +
                Math.sin(0.26 * z) * fold * 0.04),
            height - fold * 0.9 + ripple * 0.75 - Math.max(0, z - 96),
            z,
          );
        }
        blanket.computeVertexNormals();
        b.add(blanket, color, 0, 0, 0);
      }
      for (const i of [-1, 1])
        pad(cream, i * 43, 61, -69, 78, 22, 44, 10, -0.45, 0, 0, 4);
      for (const i of [-1, 1])
        pad("f#e6d4bc", i * 43, 64, -52, 69, 14, 42, 7, -0.65, 0, 0.04 * i, 3);
      for (let i = -85; i <= 85; i += 2)
        rod("f#be9e79", [i, 53, 93], [i, 49 + Math.cos(i), 100], 0.32);
      break;
    case 4: {
      const hide = "b" + cloth(tan).slice(1);
      for (const i of [-1, 1]) {
        const x = i * 35;
        b.curve(
          dark,
          [
            [x, 1, 37],
            [x, 20, 33],
            [x, 51, 30],
            [x, 55, 26],
            [x, 55, 8],
            [x, 56, -14],
            [x, 61, -30],
            [x, 73, -35],
          ],
          2.55,
        );
        b.curve(
          dark,
          [
            [x, 1, -40],
            [x, 28, -34],
            [x, 57, -30],
          ],
          2.6,
        );
        b.curve(
          dark,
          [
            [x, 18, -36],
            [x, 19, -30],
            [x, 19, 26],
            [x, 20, 33],
          ],
          2.8,
        );
      }
      box(dark, 0, 20, 2, 70, 5, 67, 2);
      box(dark, 0, 48, -27, 70, 57, 5, 2, -0.32);
      pad(hide, 0, 32, 6, 65, 18, 62, 6, 0, 0, 0, 2);
      pad(hide, 0, 58, -19, 64, 51, 18, 7, -0.32, 0, 0, 3);
      b.piping("b#93522b", 0, 36, 6, 65, 62, 7);
      break;
    }
    case 6:
    case 9: {
      const cloud = p.id === 6,
        c = cloth(cloud ? cream : "f#97836d"),
        r = cloud ? 13 : 5;
      box("#38291d", 0, 2, 0, 200, 4, 78, 1);
      box(c, 0, 32, -38, 212, 59, 17, 8);
      for (let i = -1; i <= 1; i++) {
        const long = !cloud && i === 1,
          depth = long ? 137 : 74,
          z = long ? 43 : 11;
        if (long) box(dark, 62, 2, 80, 57, 4, 54, 1);
        pad(c, i * 62, 22, z, 62.7, 39, depth, r, 0, 0, 0, 2.2);
        pad(c, i * 62, 55, -32, 62, 49, 27, r, -0.13, 0, i * 0.018, 2.2);
        b.piping(
          p.fabric ? c : cloud ? "f#e0cdb7" : "f#806853",
          i * 62,
          31,
          z,
          63.2,
          depth + 2.5,
          r,
        );
      }
      for (const i of [-1, 1]) {
        pad(c, i * 104, 34, 0, 22, 63, 94, r, 0, 0, 0, 1.4);
        pad(
          cloud ? "f#eddecd" : "f#b6a18a",
          i * 69,
          60,
          -4,
          41,
          41,
          14,
          4,
          -0.29,
          -i * 0.31,
          -i * 0.18,
          4.4,
        );
      }
      break;
    }
    case 7:
    case 10: {
      if (p.id === 10) {
        cyl("m#e0c5a4", 0, 30, 0, 45, 8);
        cyl("m#ceb291", 0, 13, 0, 25, 26);
        const rng = random(82);
        for (let j = 0; j < (compact ? 36 : 165); j++) {
          const t = rng() * 6.28;
          cyl(
            "#a6896a",
            Math.sin(t) * 44.94,
            26 + rng() * 7,
            Math.cos(t) * 44.94,
            rng() * 0.24,
            0.16,
          );
        }
      } else {
        // Stadium top with straight sides and semicircular ends.
        const shape = new T.Shape();
        shape.absarc(26, 0, 30, Math.PI * 1.5, Math.PI * 0.5, false);
        shape.absarc(-26, 0, 30, Math.PI * 0.5, Math.PI * 1.5, false);
        shape.closePath();
        b.add(
          new T.ExtrudeGeometry(shape, {
            depth: 5.5,
            bevelSegments: 3,
            bevelThickness: 0.6,
            bevelSize: 0.6,
            curveSegments: 24,
          }),
          wood,
          0,
          30,
          0,
          -Math.PI / 2,
        );
        for (const i of [-1, 1]) cyl(wood, i * 30, 15, 0, 15, 30);
        box("#ad9576", 11, 37, 2, 30, 2.5, 19, 0.4, 0, 0.32);
        box("#eee1cc", 11, 37, 2, 30.2, 1.8, 19.1, 0.4, 0, 0.32);
      }
      break;
    }
    case 8: {
      const c = cloth(olive);
      // Continuous wraparound back, tapered towards the arms.
      const shell = softBox(
        165,
        63,
        17,
        8,
        compact ? 32 : 64,
        compact ? 6 : 12,
        6,
      );
      const v = shell.attributes.position,
        n = shell.attributes.normal;
      for (let j = 0; j < v.count; j++) {
        const t = (v.getX(j) / 165) * 4.58,
          r = 34 - v.getZ(j),
          u = v.getY(j) / 63 + 0.5;
        const normal = new T.Vector3().fromBufferAttribute(n, j);
        v.setXYZ(
          j,
          r * Math.sin(t),
          3 + u * (69 - 18 * (t / 2.29) ** 2),
          -r * Math.cos(t),
        );
        n.setXYZ(
          j,
          normal.x * Math.cos(t) - normal.z * Math.sin(t),
          normal.y,
          normal.x * Math.sin(t) + normal.z * Math.cos(t),
        );
      }
      b.add(shell, c, 0, 0, 0);
      pad(c, 0, 20, 10, 56, 38, 59, 14, 0, 0, 0, 2);
      break;
    }
    case 11: {
      for (let i = 0; i <= 5; i++)
        box(dark, 0, i * 36 + 2, 0, 100, 3, 35, 0.35);
      for (const i of [-1, 1]) box(dark, i * 48, 92, 0, 4, 184, 35, 0.45);
      for (const i of [0, 1, 2, 3, 4]) {
        const y = 3.5 + i * 36;
        if (i % 2 === 0) {
          for (let j = 0; j < 5; j++)
            box(
              ["#f6ecdc", "#bea78b", "#d4c7af"][j % 3],
              -40 + j * 4,
              y + 10 - (j % 2),
              0,
              3.7,
              20 - (j % 2) * 2,
              16,
              0.25,
              0,
              0,
              j === 4 ? -0.16 : 0,
            );
          if (i === 2) cyl("#ae8862", 18, y + 3, 0, 12, 6, 6);
          if (i === 4) {
            cyl("m#c1aa88", 26, y + 6, 5, 9, 12, 7);
            for (let j = 0; j < 5; j++) {
              const x = 20 + j * 3;
              b.curve(
                "#465127",
                [
                  [26, y + 11, 5],
                  [x, y + 15, 11],
                  [x, y + 9, 19],
                  [x + 1, y - 10 - j * 3, 20],
                ],
                0.24,
              );
              for (let k = 0; k < 12; k++) {
                const f = k / 11;
                b.add(
                  new T.SphereGeometry(
                    1,
                    compact ? 5 : 8,
                    compact ? 4 : 6,
                  ).scale(2.1, 3.4, 0.5),
                  k % 2 ? "#51662d" : "#31441b",
                  x + Math.sin(k * 2.3) * 2,
                  y + 13 - f * (25 + 3 * j),
                  Math.min(20, 10 + f * 30),
                  -0.42,
                  k * 0.7,
                  Math.sin(k) * 0.7,
                );
              }
            }
          }
        } else {
          books(b, 17, y, 1);
          vase(b, -27, y, 0, i === 3 ? 9 : 11);
        }
      }
      break;
    }
    case 12: {
      const c = cloth("f#a64b27");
      for (const x of [-1, 1])
        for (const z of [-1, 1]) cyl(dark, x * 22, 3, z * 21, 4, 6);
      pad(c, 0, 22, 0, 60, 33, 60, 10, 0, 0, 0, 2);
      b.piping(cloth("f#bd6032"), 0, 29, 0, 60, 60, 10);
      break;
    }
    default:
      box(wood, 0, p.h / 2, 0, p.w, p.h, p.d, 2);
  }
  const group = b.build();
  const bounds = new T.Box3().setFromObject(group, true),
    size = bounds.getSize(new T.Vector3()),
    center = bounds.getCenter(new T.Vector3());
  for (const m of group.children)
    m.position.set(-center.x, -bounds.min.y, -center.z);
  group.scale.set(p.w / size.x, p.h / size.y, p.d / size.z);
  return group;
}
export function shadow(w: number, d: number) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: texture("s"),
      transparent: true,
      opacity: 0.63,
      depthWrite: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 1.6;
  return mesh;
}
export function shell(room: Design) {
  const { w, d, h } = room,
    wall = "m" + walls[room.wall];
  const floor = new Builder();
  floor.box("p" + floors[room.floor], 0, -7, 0, w + 16, 14, d + 16);
  if (room.decor) {
    floor.box("r#deccb0", -w * 0.05, 0.55, -d * 0.01, w * 0.67, 1, d * 0.61);
  }
  const sides = Array.from({ length: 4 }, (_, i) => {
    const b = new Builder(),
      width = i % 2 ? d : w;
    const box = b.box.bind(b);
    if (i === 1) {
      const span = width * 0.69;
      box(wall, 0, 13, 0, width, 26, 9);
      box(wall, 0, h - 14, 0, width, 28, 9);
      for (const j of [-1, 1]) {
        box(wall, (j * (width + span)) / 4, h / 2, 0, (width - span) / 2, h, 9);
        box(black, (j * span) / 2, h / 2, 4, 4, h - 48, 7);
      }
      for (const j of [-1, 1])
        box(black, (j * span) / 6, h / 2, 2, 2.6, h - 52, 4);
      box(dark, 0, 26, 3, span + 12, 4, 17);
      box(black, 0, h - 4, 9, span + 55, 2, 3);
      for (const j of [-1, 1]) {
        const width = Math.min(58, span * 0.23);
        const drape = new T.PlaneGeometry(
          width,
          h - 7,
          compact ? 52 : 112,
          compact ? 8 : 24,
        );
        const pos = drape.attributes.position;
        for (let n = 0; n < pos.count; n++) {
          const t = pos.getX(n) / width + 0.5,
            v = pos.getY(n) / (h - 7) + 0.5,
            phase = t * 41 + 0.55 * Math.sin(t * 17 + v * 3);
          pos.setXYZ(
            n,
            j * span * 0.5 + width * (t - 0.5) * (1.24 - v * 0.28),
            pos.getY(n) + 0.65 * Math.sin(phase),
            12 + (4 + 1.5 * v) * Math.cos(phase) + 1.6 * Math.sin(phase * 0.43),
          );
        }
        drape.computeVertexNormals();

        b.add(drape, "f#efe3cc", 0, h / 2, 0);
      }
    } else box(wall, 0, h / 2, 0, width, h, 9);
    box("#f6eee1", 0, 5, 5, width, 10, 2);
    box("#e9dfcf", 0, h - 2, 5, width, 4, 3);
    box("#fdf9f0", 0, 10, 5, width, 1, 2.4, 0.35);
    if (i === 0 && room.decor) {
      const s = Math.min(w * 0.24, h * 0.39);
      for (let k = 0; k < 35; k++)
        box(dark, width / 2 - 4 - k * 3.2, h / 2, 5, 2.6, h, 3);
      box(black, -w * 0.06, h * 0.61, 6, s + 7, s + 7, 5);
      box("#fff5dd", -w * 0.06, h * 0.61, 9, s + 5, s + 5, 2);
      box("a#ffffff", -w * 0.06, h * 0.61, 10.5, s * 0.9, s * 0.9, 1);
    }
    if (i === 2) {
      box(oak, width * 0.24, 103, 5, 92, 206, 4);
      box(dark, width * 0.24, 103, 8, 84, 201, 3);
      b.rod(
        black,
        [width * 0.24 - 35, 95, 12],
        [width * 0.24 - 20, 95, 12],
        1.5,
      );
    }
    if (i === 3 && room.decor) {
      box(dark, 0, 37, 17, width * 0.58, 39, 36, 2);
      box(black, 0, 128, 7, 156, 90, 6, 2);
      box("g#232527", 0, 128, 11, 151, 85, 2);
      for (const j of [-1, 0, 1])
        box(dark, j * width * 0.19, 37, 35, width * 0.19 - 0.8, 37, 2, 0.6);
      box("l#fff2d6", 0, 77, 10.1, 1.1, 0.45, 0.3);
      books(b, 54, 57, 16);
      vase(b, -62, 57, 16, 9);
    }
    const group = b.build();
    group.rotation.y = (i * Math.PI) / 2;
    group.position.set(
      [0, -w / 2 - 4, 0, w / 2 + 4][i],
      0,
      [-d / 2 - 4, 0, d / 2 + 4, 0][i],
    );
    return group;
  });
  const decor = new Builder();
  if (room.decor) {
    const x = -w * 0.398,
      z = -d * 0.365;
    decor.cyl("m#d0bfaa", x, 21, z, 20, 42, 15);
    decor.cyl("m#e2d1b8", x, 41, z, 21, 4);
    decor.cyl("#38271b", x, 43, z, 19, 1);
    const rng = random(12);
    decor.curve(
      dark,
      [
        [x, 43, z],
        [x + 5, 74, z + 3],
        [x - 2, 109, z],
        [x + 3, 138, z],
      ],
      2.55,
    );
    for (let i = 0; i < 16; i += compact ? 2 : 1) {
      const t = i * 2.4,
        endY = 115 + i * 5.2,
        reach = 22 + rng() * 14,
        a: Point = [x + Math.sin(t) * reach, endY, z + Math.cos(t) * reach];
      decor.curve(
        dark,
        [
          [x + 1, 79 + i * 3, z],
          [x + (a[0] - x) * 0.6, endY - 28, z + (a[2] - z) * 0.56],
          a,
        ],
        0.76,
      );
      for (let j = 0; j < 8; j++) {
        const angle = t + j * 2.4,
          length = rng() * 15 + 6;
        const tip: Point = [
          a[0] + Math.cos(angle) * length,
          endY + rng() * 19 - 7,
          a[2] + Math.sin(angle) * length,
        ];
        decor.rod(dark, a, tip, 0.22);
        for (let k = 0; k < 12; k += compact ? 2 : 1) {
          const f = k / 11;
          const leaf = new T.PlaneGeometry(1, 1, 2, compact ? 3 : 5);
          const v = leaf.attributes.position;
          for (let n = 0; n < v.count; n++) {
            const u = v.getX(n),
              s = v.getY(n) + 0.5;
            v.setXYZ(
              n,
              u * 3.1 * Math.sin(s * Math.PI),
              s * 9,
              Math.abs(u) * 1.2 - 3 * s * s,
            );
          }
          leaf.computeVertexNormals();
          decor.add(
            leaf,
            ["e#68723c", "e#515b2e", "e#8a9059", "e#364725"][k % 4],
            a[0] + (tip[0] - a[0]) * f,
            a[1] + (tip[1] - a[1]) * f,
            a[2] + (tip[2] - a[2]) * f,
            0.32 + rng() * 1.5,
            angle + k * 2.4,
            rng() - 0.5,
          );
        }
      }
    }
    decor.rod(black, [0, h, 0], [0, h - 58, 0], 0.55);
    for (let j = 0; j < 4; j++)
      decor.cyl("l#fff1ce", 0, h - 55 - j * 4, 0, 12 + j * 3, 4, 16 + j * 3);
    decor.cyl("g#9f794d", 0, h - 69, 0, 25, 1);
    decor.cyl("l#fff3d9", 0, h - 69.7, 0, 23, 0.5);
    decor.cyl(black, 0, h - 1, 0, 6, 2);
    decor.cyl("#b59163", 0, h - 51, 0, 6, 7);
  }
  return { floor: floor.build(), sides, decor: decor.build() };
}
export function dispose(obj: T.Object3D) {
  obj.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
}
