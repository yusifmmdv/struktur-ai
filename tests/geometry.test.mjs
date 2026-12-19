import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import * as T from "three";
import { piece } from "../lib/space.ts";
import { items } from "../lib/catalog.ts";

async function profile(mobile) {
  const suffix = mobile ? "?compact" : "?full";
  const hooks = registerHooks({
    resolve(id, ctx, next) {
      if (id === "@/lib/space")
        return next(new URL("../lib/space.ts", import.meta.url).href, ctx);
      if (id === "./surfaces" || id === "./quality")
        return next(
          new URL(
            "../components/studio/" + id.slice(2) + ".ts" + suffix,
            import.meta.url,
          ).href,
          ctx,
        );
      return next(id, ctx);
    },
  });
  try {
    globalThis.window = {
      innerWidth: mobile ? 390 : 1440,
      matchMedia: () => ({ matches: mobile }),
    };
    const { model, shell, dispose } = await import(
      "../components/studio/models.ts" + suffix
    );
    const scene = new T.Scene();
    const room = shell({
      w: 520,
      d: 410,
      h: 290,
      wall: 0,
      floor: 0,
      decor: true,
    });
    scene.add(...room.sides, room.decor, room.floor);
    for (const id of [6, 7, 4, 11, 12]) {
      const group = model(piece(items[id]));
      const size = new T.Box3()
        .setFromObject(group, true)
        .getSize(new T.Vector3());
      assert.ok(Math.abs(size.x - items[id].w) < 0.01);
      scene.add(group);
    }
    let triangles = 0;
    scene.traverse((mesh) => {
      if (mesh.isMesh) {
        triangles += mesh.geometry.attributes.position.count / 3;
        for (const a of Object.values(mesh.geometry.attributes))
          assert.ok(a.array.every(Number.isFinite));
      }
    });
    dispose(scene);
    return triangles;
  } finally {
    delete globalThis.window;
    hooks.deregister();
  }
}
test("mobile scene retains furniture bounds at lower triangle count", async (t) => {
  t.mock.method(T.TextureLoader.prototype, "load", () => new T.Texture());
  const ctx = {
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    arc() {},
    fill() {},
    getImageData() {
      return { data: [] };
    },
    putImageData() {},
  };
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  t.after(() => {
    delete globalThis.document;
  });
  const full = await profile(false);
  const mobile = await profile(true);
  t.diagnostic("Sample room triangles, desktop " + full + ", mobile " + mobile);
  assert.ok(mobile > 0 && mobile < full * 0.65);
});
