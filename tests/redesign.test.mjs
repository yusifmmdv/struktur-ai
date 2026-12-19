import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { items } from "../lib/catalog.ts";
import { spawn, valid, floors, walls } from "../lib/space.ts";
import { FrameBudget } from "../components/studio/quality.ts";
const hooks = registerHooks({
  resolve(id, ctx, next) {
    if (id === "@/lib/space")
      return next(new URL("../lib/space.ts", import.meta.url).href, ctx);
    return next(id, ctx);
  },
});
const { redesign, photoPalette, suggestions } =
  await import("../lib/redesign.ts");
hooks.deregister();
const base = {
  name: "Qonaq otağı",
  w: 520,
  d: 410,
  h: 290,
  wall: 0,
  floor: 0,
  light: 0,
  objects: [],
  decor: false,
  budget: 4000,
};
test("each design stays in budget and has a valid walking position", () => {
  for (const q of suggestions)
    for (const budget of [2000, 4000])
      for (const [w, d] of [
        [360, 450],
        [520, 410],
        [180, 180],
      ]) {
        const { room, recognized } = redesign(
          { ...base, w, d, budget },
          q,
          items,
        );
        assert.ok(recognized, q);
        assert.ok(spawn(room), q);
        assert.ok(room.objects.every((p) => valid(room, p)));
        assert.ok(
          room.objects.reduce((sum, p) => sum + items[p.id].price, 0) <= budget,
        );
        if (w > 200) assert.ok(room.objects.length);
      }
});
test("room brief supports four diners, reading nook, accents, undoable layout preservation and unavailable stock", () => {
  const dining = redesign(base, suggestions[3], items, [1]).room;
  assert.equal(dining.objects.filter((x) => x.id === 1).length, 4);
  assert.ok(dining.objects.some((x) => x.id === 0));
  const reading = redesign(base, suggestions[1], items).room;
  assert.ok(
    reading.objects.some((x) => x.id === 8) &&
      reading.objects.some((x) => x.id === 11),
  );
  assert.equal(reading.light, 1);
  const newColors = redesign(
    reading,
    "Mebelləri saxla, tünd döşəmə, gecə",
    items,
  ).room;
  assert.equal(newColors.objects, reading.objects);
  assert.equal(newColors.floor, 1);
  assert.equal(newColors.light, 2);
  assert.equal(reading.light, 1);
  const catalog = items.map((p) =>
    p.id === 7 ? { ...p, stock: "Stokda yoxdur" } : p,
  );
  const next = redesign(base, "yaşıl divan və masa", catalog);
  assert.ok(next.skipped.includes(7));
  assert.equal(next.room.objects.find((x) => x.id === 6).fabric, "#747856");
  assert.equal(redesign(base, "????", items).recognized, false);
});
test("photo palette uses upper and lower regions separately", () => {
  const rgba = new Uint8ClampedArray(48 * 48 * 4);
  for (let i = 0; i < 48 * 48; i++) {
    const hex = i < 48 * 24 ? walls[3] : floors[1];
    rgba.set(
      [
        ...hex
          .slice(1)
          .match(/../g)
          .map((n) => parseInt(n, 16)),
        255,
      ],
      i * 4,
    );
  }
  assert.deepEqual(photoPalette(rgba, 48, 48), { wall: 3, floor: 1 });
});
test("mobile resolution decreases under sustained load and recovers only after several smooth windows", () => {
  const budget = new FrameBudget();
  for (let i = 0; i < 90; i++) budget.sample(1 / 18);
  assert.equal(budget.ratio, 0.75);
  for (let i = 0; i < 30; i++) budget.sample(1 / 60);
  assert.equal(budget.ratio, 0.75);
  for (let i = 0; i < 1200; i++) budget.sample(1 / 60);
  assert.equal(budget.ratio, 1.15);
  assert.equal(budget.sample(9), 1.15);
});
