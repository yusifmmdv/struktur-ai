import { compact, FrameBudget } from "./quality";
import { Walk } from "./walk";
import { Occlusion } from "./occlusion";
import { Garden } from "./daylight";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from "react";
import * as T from "three";
import {
  canWalk,
  place,
  radians,
  spawn,
  type Design,
  type Piece,
} from "@/lib/space";
import { finishDrag, select, useStudio } from "./state";
import { dispose, model, shadow, shell } from "./models";
import type { OrbitControls as Controls } from "three-stdlib";
export type CameraTools = {
  wake?: () => void;
  zoom: (factor: number) => void;
  home: () => void;
  drop: (x: number, y: number) => { x: number; z: number } | null;
};
export type SceneProps = {
  tools: RefObject<CameraTools | null>;
  stick: RefObject<{ x: number; z: number }>;
  onLoss: () => void;
};
function Furniture({ item }: { item: Piece }) {
  const { id, color, fabric, w, d, h, key } = item;
  const mesh = useMemo(
    () => model({ id, color, fabric, w, d, h, key, x: 0, z: 0, angle: 0 }),
    [id, color, fabric, w, d, h, key],
  );
  const shade = useMemo(() => shadow(w * 1.5, d * 1.58), [w, d]);
  useEffect(() => () => dispose(mesh), [mesh]);
  useEffect(() => () => dispose(shade), [shade]);
  const active = useStudio((s) => s.selected === key && s.mode !== "Gəzinti");
  const move = useStudio((s) => (s.preview?.key === key ? s.preview : null));
  const bad = useStudio((s) => s.invalid);
  const p = move || item;
  return (
    <group position={[p.x, 0, p.z]} rotation-y={radians(p.angle)}>
      <primitive object={mesh} userData={{ key }} />
      <primitive object={shade} raycast={() => null} />
      {active && (
        <group position-y={2}>
          {[-1, 1].map((i) => (
            <group key={i}>
              <mesh position={[0, 0, i * (d / 2 + 3)]}>
                <boxGeometry args={[w + 8, 1.6, 2]} />
                <meshBasicMaterial color={bad ? "#d32112" : "#ad5829"} />
              </mesh>
              <mesh position={[i * (w / 2 + 3), 0, 0]}>
                <boxGeometry args={[2, 1.6, d + 8]} />
                <meshBasicMaterial color={bad ? "#d32112" : "#ad5829"} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}
function Interior({ room, walk }: { room: Design; walk: boolean }) {
  const { w, d, h, light, wall, floor, decor } = room;
  const house = useMemo(
    () =>
      shell({
        w,
        d,
        h,
        light: 0,
        wall,
        floor,
        decor,
        name: "",
        budget: 0,
        objects: [],
      }),
    [w, d, h, wall, floor, decor],
  );
  const base = useMemo(() => shadow(w * 1.65, d * 1.74), [w, d]);
  useEffect(
    () => () => {
      house.sides.forEach(dispose);
      dispose(house.floor);
      dispose(house.decor);
    },
    [house],
  );
  useEffect(() => () => dispose(base), [base]);
  useFrame(({ camera }) => {
    const { x, z } = camera.position;
    setVisibility(house.sides[0], walk || z > -d / 2);
    setVisibility(house.sides[1], walk || x > -w / 2);
    setVisibility(house.sides[2], walk || z < d / 2);
    setVisibility(house.sides[3], walk || x < w / 2);
    setVisibility(
      house.decor,
      walk || (house.sides[0].visible && house.sides[1].visible),
    );
  });
  const sun = useRef<T.DirectionalLight>(null);
  // No shadow pass on camera-only frames. Rebuild when a caster or the sun changes.
  useLayoutEffect(() => {
    if (sun.current) sun.current.shadow.needsUpdate = true;
  }, [room, walk]);
  const range = Math.max(w, d, h);
  return (
    <>
      <color
        attach="background"
        args={[["#edece8", "#e6ddd3", "#232930"][light]]}
      />
      <Suspense fallback={null}>
        <Garden room={room} />
      </Suspense>
      <hemisphereLight
        intensity={[0.84, 0.54, 0.3][light]}
        color={["#fff9ee", "#ffebdf", "#a8b8f5"][light]}
        groundColor="#c9b59e"
      />
      <directionalLight
        ref={sun}
        shadow-autoUpdate={!walk}
        position={[
          -range * 1.8,
          range * (light === 1 ? 0.63 : 1.13),
          range * 0.66,
        ]}
        intensity={[3.9, 2.65, 0.22][light]}
        color={["#fff5df", "#ffbf87", "#d2deff"][light]}
        castShadow
        shadow-mapSize-width={compact ? 768 : 1536}
        shadow-mapSize-height={compact ? 768 : 1536}
        shadow-radius={3.5}
        shadow-camera-left={-range * 0.8}
        shadow-camera-right={range * 0.8}
        shadow-camera-top={range * 0.8}
        shadow-camera-bottom={-range * 0.8}
        shadow-camera-far={range * 6}
        shadow-bias={-0.0003}
        shadow-normalBias={0.34}
      />
      <pointLight
        position={[0, h * 0.67, 0]}
        color="#ffd39a"
        intensity={[17500, 65000, 98000][light]}
        decay={2}
      />
      <pointLight
        position={[-w / 2 + 36, h * 0.65, 5]}
        color={light === 2 ? "#abbdff" : "#fff4de"}
        intensity={light === 2 ? 13500 : 65000}
        decay={2}
      />
      <primitive object={base} position-y={-15} />
      <primitive object={house.floor} />
      <primitive object={house.decor} />
      {house.sides.map((s, i) => (
        <primitive key={i} object={s} />
      ))}
      {walk && (
        <mesh position-y={h}>
          <boxGeometry args={[w, 2, d]} />
          <meshStandardMaterial color="#f3ebe1" />
        </mesh>
      )}
      {room.objects.map((p) => (
        <Furniture key={p.key} item={p} />
      ))}
    </>
  );
}
function setVisibility(group: T.Object3D, visible: boolean) {
  group.visible = visible;
}
function bindCamera(
  camera: T.Camera,
  gl: T.WebGLRenderer,
  scene: T.Scene,
  invalidate: () => void,
  width: number,
  height: number,
  controls: RefObject<Controls | null>,
  keys: RefObject<Set<string>>,
  motion: RefObject<Walk>,
  tools: SceneProps["tools"],
  walk: boolean,
  w: number,
  d: number,
  h: number,
  onLoss: () => void,
) {
  const el = gl.domElement,
    cam = camera as T.PerspectiveCamera,
    orbit = controls.current;
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const project = (x: number, y: number) => {
    const rect = el.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        (2 * (x - rect.left)) / rect.width - 1,
        1 - (2 * (y - rect.top)) / rect.height,
      ),
      cam,
    );
    return ray.ray.intersectPlane(plane, new T.Vector3());
  };
  function home() {
    cam.fov = walk
      ? T.MathUtils.clamp(77 - 12 * (width / height - 0.55), 56, 78)
      : 36;
    cam.near = 1;
    cam.far = 15000;
    cam.updateProjectionMatrix();
    if (walk) {
      const start = spawn(useStudio.getState().room);
      cam.position.set(start?.x || 0, Math.min(h - 12, 153), start?.z || 0);
      cam.rotation.set(-0.305, 0.085, 0, "YXZ");
      motion.current.reset(cam);
    } else if (orbit) {
      const range = Math.max(w, d, h);
      const length =
        Math.max(
          (Math.hypot(w, d) * 0.91) / Math.min(1.55, width / height),
          Math.hypot(w, d) * 0.56 + h * 0.83,
        ) * 1.99;
      orbit.target.set(0, h * 0.28, 0);
      cam.position
        .set(0.59, 0.74, 1)
        .normalize()
        .multiplyScalar(length)
        .add(orbit.target);
      orbit.minDistance = range * 0.38;
      orbit.maxDistance = Math.max(range * 4, length * 1.6);
      orbit.update();
    }
    invalidate();
  }
  home();
  tools.current = {
    home,
    wake: invalidate,
    drop: project,
    zoom: (factor) => {
      if (!orbit) return;
      cam.position.sub(orbit.target).multiplyScalar(factor).add(orbit.target);
      orbit.update();
      invalidate();
    },
  };
  let drag: { p: Piece; x: number; z: number } | undefined,
    look: { x: number; y: number } | undefined;
  let pointer = -1,
    travel = 0;
  function down(e: PointerEvent) {
    if (e.button !== 0 || pointer !== -1) return;
    if (walk) {
      travel = 0;
      motion.current.destination = null;
      look = { x: e.clientX, y: e.clientY };
      pointer = e.pointerId;
      el.setPointerCapture(pointer);
      return;
    }
    const hit = project(e.clientX, e.clientY);
    if (!hit) return;
    let obj: T.Object3D | undefined;
    for (const event of ray.intersectObjects(scene.children, true)) {
      let parent: T.Object3D | null = event.object;
      while (parent && !parent.userData.key) parent = parent.parent;
      if (parent) {
        obj = parent;
        break;
      }
    }
    const p = useStudio
      .getState()
      .room.objects.find((o) => o.key === obj?.userData.key);
    select(p?.key || "");
    if (!p || !orbit) return;
    orbit.enabled = false;
    pointer = e.pointerId;
    el.setPointerCapture(pointer);
    drag = { p, x: hit.x - p.x, z: hit.z - p.z };
  }
  function move(e: PointerEvent) {
    if (e.pointerId !== pointer) return;
    if (look) {
      const dx = e.clientX - look.x,
        dy = e.clientY - look.y;
      travel += Math.hypot(dx, dy);
      motion.current.turn(dx, dy);
      look = { x: e.clientX, y: e.clientY };
      invalidate();
      return;
    }
    if (!drag) return;
    const hit = project(e.clientX, e.clientY);
    if (!hit) return;
    const { p, x, z } = drag;
    const next = place(useStudio.getState().room, p, hit.x - x, hit.z - z);
    useStudio.setState({
      preview: next || { ...p, x: hit.x - x, z: hit.z - z },
      invalid: !next,
    });
  }
  function stop(e?: PointerEvent) {
    if (e && pointer !== e.pointerId) return;
    if (look && travel < 6 && e?.type === "pointerup") {
      const target = project(e.clientX, e.clientY);
      if (target && canWalk(useStudio.getState().room, target.x, target.z)) {
        motion.current.destination = target;
        invalidate();
      }
    }
    if (drag) finishDrag(!e || e.type === "pointercancel");
    if (orbit) orbit.enabled = true;
    if (pointer !== -1 && el.hasPointerCapture(pointer))
      el.releasePointerCapture(pointer);
    drag = undefined;
    look = undefined;
    pointer = -1;
  }
  function key(e: KeyboardEvent) {
    if (!walk || (e.target as HTMLElement)?.matches("input,textarea,select"))
      return;
    if (
      [
        "KeyQ",
        "KeyE",
        "KeyW",
        "KeyA",
        "KeyS",
        "KeyD",
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
      ].includes(e.code)
    ) {
      e.preventDefault();
      if (e.type === "keydown") keys.current.add(e.code);
      else keys.current.delete(e.code);
      invalidate();
    }
  }
  const clear = () => {
    keys.current.clear();
    motion.current.destination = null;
    motion.current.speed.set(0, 0);
    stop();
  };
  el.addEventListener("pointerdown", down, true);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", stop);
  el.addEventListener("pointercancel", stop);
  el.addEventListener("webglcontextlost", onLoss);
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", key);
  window.addEventListener("blur", clear);
  return () => {
    clear();
    tools.current = null;
    el.removeEventListener("pointerdown", down, true);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", stop);
    el.removeEventListener("pointercancel", stop);
    el.removeEventListener("webglcontextlost", onLoss);
    window.removeEventListener("keydown", key);
    window.removeEventListener("keyup", key);
    window.removeEventListener("blur", clear);
  };
}
function Controller({ tools, stick, onLoss }: SceneProps) {
  const { camera, gl, scene, invalidate, size } = useThree();
  const controls = useRef<Controls>(null);
  const room = useStudio((s) => s.room),
    walk = useStudio((s) => s.mode === "Gəzinti");
  const { w, h, d } = room;
  const keys = useRef(new Set<string>());
  const motion = useRef(new Walk());
  const budget = useRef(new FrameBudget());
  useEffect(
    () =>
      bindCamera(
        camera,
        gl,
        scene,
        invalidate,
        size.width,
        size.height,
        controls,
        keys,
        motion,
        tools,
        walk,
        w,
        d,
        h,
        onLoss,
      ),
    [
      camera,
      gl,
      invalidate,
      scene,
      tools,
      walk,
      w,
      d,
      h,
      size.width,
      size.height,
      onLoss,
    ],
  );
  useFrame((state, dt) => {
    if (compact && walk) {
      const ratio = budget.current.sample(dt);
      if (Math.abs(state.viewport.dpr - ratio) > 0.01) state.setDpr(ratio);
    }
    if (
      walk &&
      motion.current.frame(state.camera, room, dt, keys.current, stick.current)
    )
      state.invalidate();
  });
  return (
    <>
      <Interior room={room} walk={walk} />
      {!walk && (
        <OrbitControls
          ref={controls}
          enablePan={false}
          enableDamping
          dampingFactor={0.15}
          minPolarAngle={0.12}
          maxPolarAngle={1.48}
        />
      )}
    </>
  );
}
export default function Scene(props: SceneProps) {
  const light = useStudio((s) => s.room.light);
  return (
    <Canvas
      scene={{
        environmentIntensity: [0.17, 0.11, 0.035][light],
      }}
      shadows={{ type: T.PCFShadowMap }}
      dpr={compact ? 1.15 : [1, 1.5]}
      frameloop="demand"
      gl={{
        antialias: !compact,
        alpha: false,
        powerPreference: "high-performance",
      }}
      camera={{ position: [450, 580, 780], near: 1, far: 15000, fov: 36 }}
    >
      <Controller {...props} />
      <Occlusion />
    </Canvas>
  );
}
