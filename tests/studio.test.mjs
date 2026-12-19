import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import * as T from "three";
import { items } from "../lib/catalog.ts";
import { piece, canWalk } from "../lib/space.ts";

// Resolve the app's TypeScript aliases for the Node 24 test runner.
const hooks = registerHooks({
  resolve(id, ctx, next) {
    if (id === "./quality")
      return next(
        new URL("../components/studio/quality.ts", import.meta.url).href,
        ctx,
      );
    if (id === "@/lib/space")
      return next(new URL("../lib/space.ts", import.meta.url).href, ctx);
    if (id === "./surfaces" && ctx.parentURL.endsWith("/studio/models.ts"))
      return next("./surfaces.ts", ctx);
    return next(id, ctx);
  },
});
const { Walk } = await import("../components/studio/walk.ts");
const { model, dispose } = await import("../components/studio/models.ts");
hooks.deregister();

test("all 13 catalog meshes have finite geometry, accurate size and floor contact", (t) => {
  // This checks geometry without a GPU. Skip DOM-backed material loading.
  t.mock.method(T.TextureLoader.prototype, "load", () => new T.Texture());
  const context = {
    fillRect() {},
    getImageData: () => ({ data: [] }),
    putImageData() {},
  };
  globalThis.document = {
    createElement: () => ({ getContext: () => context }),
  };
  t.after(() => {
    delete globalThis.document;
  });
  const scene = new T.Scene();
  for (const product of items) {
    const group = model(piece(product));
    scene.add(group);
    const bounds = new T.Box3().setFromObject(group, true);
    const size = bounds.getSize(new T.Vector3());
    for (const [actual, expected] of [
      [size.x, product.w],
      [size.z, product.d],
      [size.y, product.h],
      [bounds.min.y, 0],
    ]) {
      assert.ok(
        Math.abs(actual - expected) < 0.01,
        product.name + " " + actual + " vs " + expected,
      );
    }
    for (const mesh of group.children) {
      for (const attribute of Object.values(mesh.geometry.attributes))
        assert.ok(attribute.array.every(Number.isFinite), product.name);
    }
  }
  assert.equal(scene.children.length, 13);
  dispose(scene);
});

const room = {
  w: 520,
  d: 410,
  h: 290,
  objects: [piece(items[6])],
  decor: true,
};
test("walk stops at the sofa and settles to eye height after releasing keys", () => {
  const cam = new T.PerspectiveCamera();
  cam.position.set(0, 153, 178);
  const walk = new Walk();
  const keys = new Set(["KeyW"]);
  const idle = { x: 0, z: 0 };
  for (let i = 0; i < 150; i++) {
    walk.frame(cam, room, 1 / 60, keys, idle);
    assert.ok(canWalk(room, cam.position.x, cam.position.z));
  }
  assert.ok(cam.position.z < 69 && cam.position.z >= 65.5);
  keys.clear();
  for (let i = 0; i < 120; i++) walk.frame(cam, room, 1 / 60, keys, idle);
  assert.ok(Math.abs(cam.position.y - 153) < 0.01);
  assert.equal(walk.frame(cam, room, 1 / 60, keys, idle), false);
});

test("floor navigation reaches free space and manual steering cancels it", () => {
  const walk = new Walk(),
    cam = new T.PerspectiveCamera();
  cam.position.set(0, 153, 178);
  walk.destination = { x: 100, z: 122 };
  for (let i = 0; i < 150; i++)
    walk.frame(cam, room, 1 / 60, new Set(), { x: 0, z: 0 });
  assert.ok(Math.hypot(cam.position.x - 100, cam.position.z - 122) < 2);
  walk.destination = { x: 0, z: 160 };
  walk.frame(cam, room, 1 / 60, new Set(), { x: 1, z: 0 });
  assert.equal(walk.destination, null);
});
