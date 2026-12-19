import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
const hooks = registerHooks({
  resolve(id, ctx, next) {
    if (id === "./redesign" || id === "@/lib/space")
      return next(
        new URL("../lib/" + id.split("/").pop() + ".ts", import.meta.url).href,
        ctx,
      );
    return next(id, ctx);
  },
});
const { frameTimes, videoFrames, suggested } =
  await import("../lib/capture.ts");
hooks.deregister();

test("sample centers avoid video endpoints", () => {
  assert.deepEqual(frameTimes(16, suggested), [1, 3, 5, 7, 9, 11, 13, 15]);
  for (const duration of [0, NaN, -1, Infinity])
    assert.deepEqual(frameTimes(duration, 8), []);
  assert.deepEqual(frameTimes(12, 0), []);
});

test("video sampling releases media on completion, cancellation and decoder failure", async (t) => {
  const urls = [],
    released = [];
  t.mock.method(URL, "revokeObjectURL", (url) => released.push(url));
  let failed = false,
    resets = 0;
  class Video extends EventTarget {
    duration = 10;
    videoWidth = 1920;
    videoHeight = 1080;
    set src(url) {
      urls.push(url);
      queueMicrotask(() =>
        this.dispatchEvent(new Event(failed ? "error" : "loadedmetadata")),
      );
    }
    set currentTime(time) {
      queueMicrotask(() => this.dispatchEvent(new Event("seeked")));
    }
    removeAttribute(attr) {
      assert.equal(attr, "src");
    }
    load() {
      resets++;
    }
  }
  globalThis.document = {
    createElement(tag) {
      return tag === "video"
        ? new Video()
        : {
            getContext: () => ({
              drawImage() {},
              getImageData: () => ({
                data: new Uint8ClampedArray(48 * 48 * 4),
              }),
            }),
            toDataURL() {
              assert.deepEqual([this.width, this.height], [1280, 720]);
              return "frame";
            },
          };
    },
  };
  t.after(() => {
    delete globalThis.document;
  });
  const file = new Blob(["video"]);
  const controller = new AbortController();
  const progress = [];
  const frames = await videoFrames(file, 2, controller.signal, (n) =>
    progress.push(n),
  );
  assert.equal(frames.length, 2);
  assert.deepEqual(progress, [1, 2]);
  await assert.rejects(
    videoFrames(file, 2, controller.signal, () => controller.abort()),
    { name: "AbortError" },
  );
  failed = true;
  await assert.rejects(
    videoFrames(file, 2, new AbortController().signal, () => {}),
    /Videonu/,
  );
  assert.equal(resets, 3);
  assert.deepEqual(released, urls);
});
