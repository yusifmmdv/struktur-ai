import * as T from "three";
import { canWalk, type Design } from "@/lib/space";

type Point = { x: number; z: number };
export class Walk {
  destination: Point | null = null;
  speed = new T.Vector2();
  stride = 0;
  reduced = false;
  yaw = 0;
  pitch = 0;
  eye = 153;
  reset(cam: T.Camera) {
    this.destination = null;
    this.speed.set(0, 0);
    this.stride = 0;
    this.yaw = cam.rotation.y;
    this.pitch = cam.rotation.x;
    this.eye = cam.position.y;
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  turn(dx: number, dy: number) {
    this.yaw -= dx * 0.0044;
    this.pitch = T.MathUtils.clamp(this.pitch - dy * 0.0044, -1.38, 1.38);
  }
  frame(
    cam: T.Camera,
    room: Design,
    dt: number,
    keys: Set<string>,
    stick: Point,
  ) {
    const step = Math.min(0.05, dt);
    const pressed = (a: string, b: string) =>
      Number(keys.has(a) || keys.has(b));
    const sx =
      pressed("KeyD", "ArrowRight") - pressed("KeyA", "ArrowLeft") + stick.x;
    const sz =
      pressed("KeyS", "ArrowDown") - pressed("KeyW", "ArrowUp") + stick.z;
    const spin = Number(keys.has("KeyQ")) - Number(keys.has("KeyE"));
    this.yaw += spin * step * 1.55;
    const damp = this.reduced ? 1 : 1 - Math.exp(-28 * step);
    const yaw = T.MathUtils.lerp(cam.rotation.y, this.yaw, damp);
    const pitch = T.MathUtils.lerp(cam.rotation.x, this.pitch, damp);
    cam.rotation.set(pitch, yaw, 0, "YXZ");
    const pos = cam.position;
    const speed = 124 / Math.max(1, Math.hypot(sx, sz));
    let vx = speed * (sx * Math.cos(yaw) + sz * Math.sin(yaw));
    let vz = speed * (sz * Math.cos(yaw) - sx * Math.sin(yaw));
    if (sx || sz) this.destination = null;
    if (this.destination) {
      const dx = this.destination.x - pos.x,
        dz = this.destination.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 2) this.destination = null;
      else {
        const v = Math.min(120 / dist, 4.5);
        vx = dx * v;
        vz = dz * v;
      }
    }
    const f = this.reduced ? 1 : 1 - Math.exp(-12 * step);
    this.speed.x += (vx - this.speed.x) * f;
    this.speed.y += (vz - this.speed.y) * f;
    const x = pos.x + step * this.speed.x,
      z = pos.z + step * this.speed.y;
    const beforeX = pos.x,
      beforeZ = pos.z;
    if (canWalk(room, x, pos.z)) pos.x = x;
    else this.speed.x = 0;
    if (canWalk(room, pos.x, z)) pos.z = z;
    else this.speed.y = 0;
    const distance = Math.hypot(pos.x - beforeX, pos.z - beforeZ);
    if (distance < 0.001) this.destination = null;
    this.stride += (distance * Math.PI) / 36;
    const bounce = this.reduced
      ? 0
      : Math.sin(this.stride) * Math.min(1, this.speed.length() / 120) * 0.85;
    pos.y += (this.eye + bounce - pos.y) * Math.min(1, step * 18);
    return !!(
      this.destination ||
      keys.size ||
      sx ||
      sz ||
      this.speed.length() > 0.1 ||
      Math.abs(pos.y - this.eye) > 0.01 ||
      Math.abs(yaw - this.yaw) + Math.abs(pitch - this.pitch) > 0.0001
    );
  }
}
