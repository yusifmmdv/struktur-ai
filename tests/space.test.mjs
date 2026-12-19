import test from "node:test";
import assert from "node:assert/strict";
import {
  piece,
  place,
  findSpace,
  canWalk,
  spawn,
  put,
  valid,
  fixtures,
  overlaps,
} from "../lib/space.ts";
const room = { w: 520, d: 410, h: 290, objects: [], decor: false };
const sofa = piece({ id: 6, color: "Krem", w: 230, d: 97, h: 78 });
const furnished = put(room, sofa);
test("edge contact is allowed, intersection is not", () => {
  assert.ok(!overlaps(sofa, { ...sofa, x: 230 }));
  assert.ok(overlaps(sofa, { ...sofa, x: 229 }));
  const rotated = { ...sofa, angle: 45 };
  assert.ok(!overlaps(rotated, { ...rotated, x: 70, z: 70 }));
  assert.ok(overlaps(rotated, { ...rotated, x: 68, z: 68 }));
});
test("drag clamps to walls using rotated bounds", () => {
  const p = place(room, { ...sofa, angle: 90 }, 500, 500);
  assert.equal(p.z, 90);
  assert.ok(valid(room, p));
  assert.equal(place(room, { ...sofa, h: 291 }, 0, 0), null);
});
test("duplicating finds an unoccupied position without mutating original", () => {
  const p = findSpace(furnished, { ...sofa, key: "second" });
  assert.ok(p && !overlaps(sofa, p));
  assert.equal(put(furnished, p).objects.length, 2);
  assert.equal(furnished.objects.length, 1);
});
test("narrow rooms require rotation, full rooms reject more furniture and walking", () => {
  const narrow = { ...room, w: 150, d: 240 };
  assert.equal(findSpace(narrow, sofa).angle, 90);
  const full = put(room, { ...sofa, w: room.w, d: room.d });
  assert.equal(findSpace(full, { ...sofa, key: "second" }), null);
  assert.equal(spawn(full), null);
});
test("walk and placement respect fixed decor and furniture", () => {
  const r = { ...furnished, decor: true };
  for (const f of [...fixtures(r), sofa]) {
    assert.equal(canWalk(r, f.x, f.z), false);
    assert.equal(valid(r, { ...f, key: "copy" }), false);
  }
  const start = spawn(r);
  assert.ok(canWalk(r, start.x, start.z));
  assert.equal(canWalk(r, 255, 0), false);
});
