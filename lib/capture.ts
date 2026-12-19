import { photoPalette, type Palette } from "./redesign";

export type Shot = Palette & { url: string };
export const limit = 16;
export const suggested = 8;

// Keep only bounded stills in memory. Neither the video nor the live stream is persisted.
export function snapshot(
  source: CanvasImageSource,
  w: number,
  h: number,
): Shot {
  if (!w || !h) throw new Error("Kadr hazır deyil.");
  const canvas = document.createElement("canvas");
  const ratio = Math.min(1, 1280 / Math.max(w, h));
  canvas.width = Math.max(1, Math.round(w * ratio));
  canvas.height = Math.max(1, Math.round(h * ratio));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Bu brauzer kadrı oxuya bilmir.");
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const url = canvas.toDataURL("image/jpeg", 0.84);
  canvas.width = canvas.height = 48;
  ctx.drawImage(source, 0, 0, 48, 48);
  return { url, ...photoPalette(ctx.getImageData(0, 0, 48, 48).data, 48, 48) };
}
export async function photoFile(file: File) {
  if (file.size > 20 * 1024 * 1024)
    throw new Error("Hər foto ən çox 20 MB ola bilər.");
  const bitmap = await createImageBitmap(file);
  try {
    return snapshot(bitmap, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
}
export function frameTimes(duration: number, count: number) {
  if (!Number.isFinite(duration) || duration <= 0 || count < 1) return [];
  return Array.from(
    { length: count },
    (_, i) => (duration * (i + 0.5)) / count,
  );
}
function waitFor(el: HTMLVideoElement, event: string, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted();
    function finish() {
      clearTimeout(timeout);
      el.removeEventListener(event, success);
      el.removeEventListener("error", fail);
      signal.removeEventListener("abort", fail);
    }
    function success() {
      finish();
      resolve();
    }
    function fail() {
      finish();
      reject(new Error("Videonu oxumaq olmadı. MP4 və ya foto seçin."));
    }
    const timeout = setTimeout(fail, 12000);
    el.addEventListener(event, success);
    el.addEventListener("error", fail);
    signal.addEventListener("abort", fail);
  });
}
export async function videoFrames(
  file: File,
  count: number,
  signal: AbortSignal,
  progress: (n: number) => void,
) {
  const video = document.createElement("video");
  const url = URL.createObjectURL(file);
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  try {
    const ready = waitFor(video, "loadedmetadata", signal);
    video.src = url;
    await ready;
    const times = frameTimes(video.duration, count);
    if (!times.length) throw new Error("Müddəti məlum olan video seçin.");
    const frames: Shot[] = [];
    for (const t of times) {
      const seek = waitFor(video, "seeked", signal);
      video.currentTime = t;
      await seek;
      frames.push(snapshot(video, video.videoWidth, video.videoHeight));
      progress(frames.length);
    }
    return frames;
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}
