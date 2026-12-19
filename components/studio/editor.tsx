"use client";
import { Brief, References } from "./brief";
import { redesign } from "@/lib/redesign";
import {
  Component,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Box,
  Check,
  ChevronDown,
  Copy,
  FolderOpen,
  Footprints,
  Images,
  Grid2X2,
  Layers,
  PencilRuler,
  Maximize,
  Minus,
  Moon,
  Palette,
  Plus,
  Redo2,
  RotateCw,
  RotateCcw,
  Save,
  Search,
  Settings2,
  Sofa,
  Sun,
  Sunset,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Drawer } from "vaul";
import { motion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { go, option, stocks, useDemo, type Product } from "@/lib/demo";
import {
  findSpace,
  floors,
  piece,
  place,
  put,
  spawn,
  valid,
  walls,
  type Piece,
} from "@/lib/space";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { Field, form, Photo } from "../common";
import Plan from "./plan";
import {
  blank,
  example,
  projects,
  select,
  useStudio,
  type Mode,
  type Saved,
} from "./state";
import type { CameraTools } from "./scene";
import "./studio.css";
const Scene = memo(
  dynamic(() => import("./scene"), {
    ssr: false,
    loading: () => <div className="studioWait">3D otaq hazırlanır…</div>,
  }),
);
class WebGLBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const tabs = ["Mebellər", "Materiallar", "İşıq", "Otaq", "Siyahı", "Dizayn"];
const icons = [Sofa, Palette, Sun, Settings2, Layers, PencilRuler];
const modes: Mode[] = ["2D", "3D", "Gəzinti"];
function tool(
  name: string,
  icon: ReactNode,
  click: () => void,
  disabled = false,
) {
  return (
    <button
      type="button"
      className="tool"
      aria-label={name}
      title={name}
      disabled={disabled}
      onClick={click}
    >
      {icon}
    </button>
  );
}
function joystick(
  e: React.PointerEvent<HTMLDivElement>,
  stick: { current: { x: number; z: number } },
) {
  const el = e.currentTarget;
  if (e.type === "pointerdown") el.setPointerCapture(e.pointerId);
  if (!el.hasPointerCapture(e.pointerId)) return;
  const rect = el.getBoundingClientRect();
  const x = e.clientX - rect.left - rect.width / 2,
    z = e.clientY - rect.top - rect.height / 2;
  const f =
    e.type === "pointerup" || e.type === "pointercancel"
      ? 0
      : 1 / Math.max(32, Math.hypot(x, z));
  stick.current = { x: x * f, z: z * f };
  el.style.setProperty("--dx", x * f * 29 + "px");
  el.style.setProperty("--dy", z * f * 29 + "px");
}
function CompareRoom({ url }: { url: string }) {
  const [visible, toggle] = useState(false);
  return (
    <>
      {visible && (
        <div
          className="walkReference"
          style={{ backgroundImage: "url(" + url + ")" }}
          role="img"
          aria-label="Otağın ilkin fotosu"
        />
      )}
      <button
        type="button"
        aria-pressed={visible}
        className="compareRoom"
        onClick={() => toggle(!visible)}
      >
        {visible ? (
          <>
            <Footprints />
            3D-yə qayıt
          </>
        ) : (
          <>
            <Images />
            İlkin foto
          </>
        )}
      </button>
    </>
  );
}
export default function Editor() {
  const { all, live, room: setup, arg, detail, data, save, scan } = useDemo();
  const tour = arg === "tour" ? scan : null;
  const shots = tour?.shots || setup.references;
  const {
    room,
    mode,
    past,
    future,
    commit,
    undo,
    redo,
    load,
    selected,
    invalid,
  } = useStudio();
  const [tab, setTab] = useState(arg === "design" ? 5 : 0),
    [drawer, show] = useState(false),
    [closed, hide] = useState(false);
  const [q, search] = useState(""),
    [type, filter] = useState("");
  const [modal, open] = useState(arg === "library" ? "Layihələrim" : "");
  const [records, setRecords] = useState<Saved[]>([]);
  const [noGL, fail] = useState(false),
    [ready, start] = useState(false);
  const tools = useRef<CameraTools | null>(null),
    stick = useRef({ x: 0, z: 0 });
  const closer = () => tools.current?.zoom(0.84),
    farther = () => tools.current?.zoom(1.18),
    resetCamera = () => tools.current?.home();
  const init = useRef(false);
  const [brief, setBrief] = useState(
    tour?.brief || (arg === "new" ? setup.brief : ""),
  );
  const [photoKey, setPhotoKey] = useState("");
  const [recordId, setId] = useState("");
  const [reference, setReference] = useState(
    tour?.shots[tour.selected]?.url || (arg === "new" ? setup.photo : ""),
  );
  const p = room.objects.find((x) => x.key === selected);
  const product = p ? option(all[p.id], p.color) : null;
  const total = room.objects.reduce(
    (s, x) => s + option(all[x.id], x.color).price,
    0,
  );
  const walk = mode === "Gəzinti";
  const onLoss = useCallback(() => {
    fail(true);
    useStudio.setState({ mode: "2D" });
    toast("3D dəstəyi əlçatan deyil. 2D plan aktivdir.");
  }, []);
  useEffect(() => {
    if (init.current) return;
    init.current = true;
    queueMicrotask(() => {
      let next = tour?.design ?? (arg === "new" ? blank : example(live));
      if (arg === "new") {
        next = {
          ...blank,
          w: setup.w,
          d: setup.d,
          h: setup.h,
          name: setup.room,
          budget: setup.budget,
          wall: ["Minimal", "Klassik", "Skandinaviya"].indexOf(setup.style),
          floor: setup.tone === "Tünd" ? 1 : setup.tone === "Açıq" ? 2 : 0,
        };
      }
      const photo =
        arg === "new" && setup.references.find((p) => p.url === setup.photo);
      if (photo) next = { ...next, wall: photo.wall, floor: photo.floor };
      const ids = arg === "new" ? setup.ids : detail ? [Number(detail)] : [];
      for (const id of ids) {
        const item = all[id];
        if (!item) continue;
        const color =
          (id === Number(detail) &&
            item.colors[Number(location.hash.split("/")[3]) || 0]) ||
          item.color;
        const existing = next.objects.find((x) => x.id === id);
        const free = existing
          ? { ...existing, color }
          : findSpace(next, piece({ ...item, color }));
        if (free) next = put(next, free);
        else toast(item.name + " üçün boş yer tapılmadı.");
      }
      if (arg === "new" && setup.brief.trim()) {
        const plan = redesign(
          next,
          setup.brief,
          live.map((x) =>
            x.id === Number(detail)
              ? option(
                  x,
                  x.colors[Number(location.hash.split("/")[3]) || 0] || x.color,
                )
              : x,
          ),
          ids,
        );
        if (!plan.recognized)
          toast("İstək tanınmadı. Dizayn bölməsində nümunə seçin.");
        else if (
          plan.room.objects.length &&
          ids.every((id) => plan.room.objects.some((x) => x.id === id))
        ) {
          next = plan.room;
          if (plan.skipped.length)
            toast("Ölçü, stok və büdcəyə uyğun mebellər əlavə edildi.");
        } else
          toast(
            "Seçimləri saxladıq. Avtomatik düzülüş üçün büdcə və ölçüləri yoxlayın.",
          );
      }
      load(next);
      useStudio.setState({
        mode: (tour || arg === "walk") && spawn(next) ? "Gəzinti" : "3D",
      });
      try {
        const el = document.createElement("canvas");
        const gl = el.getContext("webgl2");
        if (!gl) onLoss();
        else gl.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        onLoss();
      }
      if (arg === "design")
        show(window.matchMedia("(max-width: 850px)").matches);
      start(true);
    });
  }, [all, arg, detail, live, load, setup, onLoss, tour]);
  useEffect(() => {
    if (modal === "Layihələrim")
      projects()
        .then(setRecords)
        .catch(() => toast.error("Layihələr oxunmadı."));
  }, [modal]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (modal || (e.target as HTMLElement).matches("input,textarea,select"))
        return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      if (e.key === "Escape") {
        select("");
        if (walk) useStudio.setState({ mode: "3D" });
      }
      if (p && (e.key === "Delete" || e.key === "Backspace")) {
        e.preventDefault();
        commit(
          { ...room, objects: room.objects.filter((x) => x.key !== p.key) },
          "",
        );
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [modal, commit, p, room, undo, redo, walk]);
  const moveStick = (e: React.PointerEvent<HTMLDivElement>) => {
    joystick(e, stick);
    tools.current?.wake?.();
  };
  function changeMode(m: Mode) {
    if (m === "Gəzinti" && !spawn(room))
      return toast("Gəzinti üçün boş yer yoxdur.");
    stick.current = { x: 0, z: 0 };
    useStudio.setState({
      mode: m,
      selected: "",
      preview: null,
      invalid: false,
    });
  }
  function add(
    x: Product,
    at?: { x: number; z: number } | null,
    duplicate?: Piece,
  ) {
    if (walk) return;
    const newItem = duplicate
      ? { ...duplicate, key: crypto.randomUUID() }
      : piece(x, at?.x || 0, at?.z || 0);
    const next = findSpace(room, newItem);
    if (!next) return toast.error("Mebel üçün kifayət qədər boş yer yoxdur.");
    commit(put(room, next), next.key);
    show(false);
  }
  function change(p: Piece) {
    const next = place(room, p, p.x, p.z);
    if (!next) return toast("Bu mövqedə başqa mebel var.");
    commit(put(room, next));
  }
  function panel(index: number) {
    setTab(index);
    show(window.matchMedia("(max-width: 850px)").matches);
    hide(false);
    select("");
  }
  function openDesign(r: Saved) {
    if (r.room.objects.some((p) => !all[p.id]))
      return toast.error("Layihənin bəzi məhsulları kataloqda yoxdur.");
    setReference("");
    setBrief("");
    load(r.room);
    setId(r.id);
    changeMode(noGL ? "2D" : "3D");
    open("");
    show(false);
  }
  const settings = (
    <form
      className="stack"
      key={[room.w, room.d, room.h, room.budget].join("-")}
      onSubmit={(e) => {
        const f = form(e),
          next = {
            ...room,
            name: f.name,
            w: +f.w,
            d: +f.d,
            h: +f.h,
            budget: +f.budget,
          };
        if (
          Math.min(next.w, next.d) < 150 ||
          Math.max(next.w, next.d) > 2000 ||
          next.h < 200 ||
          next.h > 600
        )
          return toast.error(
            "En və uzunluq 150–2000 sm, hündürlük 200–600 sm olmalıdır.",
          );
        if (next.decor && (next.w < 400 || next.d < 340 || next.h < 245))
          return toast.error("Kiçik otaq üçün dekoru söndürün.");
        if (next.objects.some((x) => !valid(next, x)))
          return toast.error("Mebelləri yeni ölçülərə uyğun yerləşdirin.");
        commit(next);
        show(false);
        toast.success("Otaq yeniləndi.");
      }}
    >
      <Field name="name" label="Layihənin adı" value={room.name} />
      <div className="pair">
        <Field name="w" type="number" label="En, sm" value={room.w} />
        <Field name="d" type="number" label="Uzunluq, sm" value={room.d} />
      </div>
      <Field name="h" type="number" label="Hündürlük, sm" value={room.h} />
      <Field name="budget" type="number" label="Büdcə, ₼" value={room.budget} />
      <Button>Tətbiq et</Button>
      {reference && (
        <div
          className="reference"
          style={{ backgroundImage: "url(" + reference + ")" }}
        />
      )}
      <Button type="button" variant="outline" onClick={() => go("A01")}>
        Yeni otaq
      </Button>
    </form>
  );
  const list = live.filter(
    (x) =>
      (!type || x.type === type) &&
      x.name.toLocaleLowerCase("az").includes(q.trim().toLocaleLowerCase("az")),
  );
  const content =
    tab === 0 ? (
      <>
        <label className="studioSearch">
          <Search />
          <input
            type="search"
            placeholder="Mebel axtar"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <div className="studioFilter">
          <select
            aria-label="Kateqoriya"
            value={type}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">Bütün kateqoriyalar</option>
            {Array.from(new Set(live.map((x) => x.type))).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <span>{list.length} məhsul</span>
        </div>
        <div className="pieces">
          {list.map((x) => (
            <button
              key={x.id}
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData("application/struktur", String(x.id))
              }
              onClick={() => add(x)}
            >
              <Photo x={x} />
              <Plus />
              <b>{x.name.split(" · ")[0]}</b>
              <small>{x.price} ₼</small>
            </button>
          ))}
        </div>
        {!list.length && <p>Mebel tapılmadı.</p>}
      </>
    ) : tab === 1 ? (
      <div className="stack">
        {(["wall", "floor"] as const).map((k) => (
          <div key={k}>
            <h3>{k === "wall" ? "Divar" : "Döşəmə"}</h3>
            <div className="samples">
              {(k === "wall" ? walls : floors).map((c, i) => (
                <button
                  key={c}
                  style={{ background: c }}
                  aria-pressed={room[k] === i}
                  onClick={() => commit({ ...room, [k]: i })}
                  aria-label={
                    (k === "wall"
                      ? [
                          "Fil sümüyü",
                          "Adaçayı",
                          "Duman",
                          "Gil",
                          "Qrafit",
                          "Ağ",
                        ]
                      : ["Palıd", "Qoz", "Açıq ağac", "Boz ağac"])[i]
                  }
                >
                  {room[k] === i && <Check />}
                </button>
              ))}
            </div>
          </div>
        ))}
        <label className="row">
          <input
            type="checkbox"
            checked={room.decor}
            onChange={(e) => {
              const next = { ...room, decor: e.target.checked };
              if (next.decor && (next.w < 400 || next.d < 340 || next.h < 245))
                return toast.error(
                  "Dekor üçün ən azı 400 × 340 × 245 sm lazımdır.",
                );
              if (next.objects.some((x) => !valid(next, x)))
                return toast.error(
                  "Dekor üçün sol arxa küncü və sağ divarı boşaldın.",
                );
              commit(next);
            }}
          />
          Dekor və xalça
        </label>
      </div>
    ) : tab === 2 ? (
      <div className="stack">
        {[Sun, Sunset, Moon].map((Icon, i) => (
          <button
            className="lightChoice"
            key={i}
            aria-pressed={i === room.light}
            onClick={() => commit({ ...room, light: i })}
          >
            <Icon />
            {["Gündüz", "Axşam", "Gecə"][i]}
            {room.light === i && <Check />}
          </button>
        ))}
      </div>
    ) : tab === 5 ? (
      <div className="stack">
        {reference && (
          <>
            <div
              className="reference"
              style={{ backgroundImage: "url(" + reference + ")" }}
            />
            <References
              photos={shots}
              current={reference}
              onSelect={(p) => {
                setReference(p.url);
                commit({ ...room, wall: p.wall, floor: p.floor });
              }}
            />
          </>
        )}
        <Brief value={brief} change={setBrief} />
        <p>
          Yeni düzülüş mövcud mebelləri əvəz edir. Əvvəlki dizayna “Geri al” ilə
          qayıda bilərsiniz.
        </p>
        <Button
          disabled={!brief.trim()}
          onClick={() => {
            const plan = redesign(room, brief, live);
            if (!plan.recognized)
              return toast("Bu istək tanınmadı. Nümunələrdən birini seçin.");
            if (!plan.room.objects.length)
              return toast("Uyğun mebel tapılmadı. Ölçü və büdcəni yoxlayın.");
            commit(plan.room, "");
            show(false);
            changeMode(noGL ? "2D" : "3D");
            if (plan.skipped.length)
              toast(
                "Ölçü, stok və ya büdcəyə görə əlavə edilmədi — " +
                  [
                    ...new Set(
                      plan.skipped.map((id) => all[id]?.name.split(" · ")[0]),
                    ),
                  ].join(", "),
              );
          }}
        >
          Yenidən dizayn et
        </Button>
        {!noGL && (
          <Button
            variant="outline"
            onClick={() => {
              show(false);
              changeMode("Gəzinti");
            }}
          >
            <Footprints />
            Otaqda gəz
          </Button>
        )}
        <Button variant="outline" onClick={() => go("A01/scan")}>
          Otağı skan et
        </Button>
      </div>
    ) : tab === 3 ? (
      settings
    ) : (
      <div className="stack">
        {room.objects.map((o) => {
          const x = option(all[o.id], o.color);
          return (
            <button
              className="entry"
              key={o.key}
              onClick={() => {
                select(o.key);
                show(false);
              }}
            >
              <Photo x={x} />
              <span>
                {x.name}
                <small>
                  {o.color} · {x.price} ₼
                </small>
              </span>
            </button>
          );
        })}
        <b>Cəmi {total} ₼</b>
        <p>Büdcə {room.budget} ₼</p>
        <Button
          disabled={!room.objects.length}
          onClick={() => {
            if (
              save({
                saved: Array.from(
                  new Set([...data.saved, ...room.objects.map((o) => o.id)]),
                ),
              })
            )
              toast.success("Seçilmişlərə əlavə edildi.");
          }}
        >
          Seçilmişlərə əlavə et
        </Button>
      </div>
    );
  const tabsUI = (
    <div className="studioTabs">
      {tabs.map((t, i) => {
        const Icon = icons[i];
        return (
          <button
            key={t}
            aria-pressed={!closed && i === tab}
            onClick={() => panel(i)}
          >
            <Icon />
            {t}
          </button>
        );
      })}
    </div>
  );
  const tray = (
    <>
      <div className="trayHead">
        <h3>{tabs[tab]}</h3>
        {tool("Paneli bağla", <X />, () => {
          hide(true);
          show(false);
        })}
      </div>
      <div className="trayBody">{content}</div>
    </>
  );
  if (!ready) return <div className="studioWait">Studiya açılır…</div>;
  return (
    <div className={"studio" + (walk ? " walking" : "")}>
      <div className="studioTop">
        <div className="row">
          {tool("Geri", <ArrowLeft />, () =>
            go(tour ? "A01/scan/edit" : "A01"),
          )}
          <button className="brand" onClick={() => go()}>
            STRUKTUR
          </button>
          <button className="fileName" onClick={() => open("Layihələrim")}>
            {room.name} <ChevronDown />
          </button>
        </div>
        <div className="row">
          {!walk && (
            <>
              {tool("Geri al", <Undo2 />, undo, !past.length)}
              {tool("Təkrarla", <Redo2 />, redo, !future.length)}
            </>
          )}
          {tool("Layihələrim", <FolderOpen />, () => open("Layihələrim"))}
          <Button onClick={() => open("Layihəni saxla")}>
            <Save />
            Saxla
          </Button>
        </div>
      </div>
      <div className="workspace">
        {!walk && (
          <>
            {tabsUI}
            {!closed && <div className="tray">{tray}</div>}
          </>
        )}
        <div
          className="stage"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const id = e.dataTransfer.getData("application/struktur");
            if (id && all[+id])
              add(all[+id], tools.current?.drop(e.clientX, e.clientY));
          }}
        >
          {mode === "2D" ? (
            <Plan tools={tools} />
          ) : (
            <WebGLBoundary onFail={onLoss}>
              <Scene tools={tools} stick={stick} onLoss={onLoss} />
            </WebGLBoundary>
          )}
          <div className="stageTop">
            <span>
              {room.w / 100} × {room.d / 100} m
            </span>
            <button
              aria-label={
                room.objects.length +
                " mebel, " +
                total +
                " ₼" +
                (total > room.budget ? ", büdcə aşıldı" : "")
              }
              disabled={walk}
              onClick={() => panel(4)}
              className={total > room.budget ? "over" : ""}
            >
              <Layers />
              {room.objects.length} mebel{" "}
              <b>
                <NumberFlow value={total} /> ₼
              </b>
              {total > room.budget && <small>Büdcə aşıldı</small>}
            </button>
          </div>
          {p && product && !walk && (
            <motion.div
              key={p.key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="inspect"
            >
              <div className="entry">
                <Photo x={product} />
                <div>
                  <b>{product.name}</b>
                  <small>
                    {product.size} · {product.price} ₼
                  </small>
                </div>
                {tool("Seçimi bağla", <X />, () => select(""))}
              </div>
              {product.colors.length > 1 && (
                <div className="swatches">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      aria-pressed={c === p.color}
                      onClick={() => change({ ...p, color: c })}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
              {[1, 4, 6, 8, 9, 12].includes(p.id) && mode === "3D" && (
                <div className="swatches fabricPreview">
                  <small>Rəng sınağı</small>
                  {Object.entries({
                    Orijinal: "",
                    Kətan: "#e1d2b6",
                    Gil: "#a65c40",
                    Zeytun: "#747856",
                    Dəniz: "#455969",
                  }).map(([name, fabric]) => (
                    <button
                      key={name}
                      title={name}
                      aria-label={name}
                      aria-pressed={(p.fabric || "") === fabric}
                      style={{ background: fabric || "white" }}
                      onClick={() => change({ ...p, fabric })}
                    >
                      {!fabric && <RotateCcw />}
                    </button>
                  ))}
                </div>
              )}
              {p.id > 12 && <small>Model ölçüləri göstərən blokdur.</small>}
              {product.stock !== stocks[0] && <small>{product.stock}</small>}
              <div className="edittools">
                {tool("Kataloq fotosu", <Images />, () =>
                  setPhotoKey(photoKey === p.key ? "" : p.key),
                )}
                {tool("Döndər", <RotateCw />, () =>
                  change({ ...p, angle: (p.angle + 15) % 360 }),
                )}
                {tool("Çoxalt", <Copy />, () => add(product, null, p))}
                {tool("Sil", <Trash2 />, () =>
                  commit(
                    {
                      ...room,
                      objects: room.objects.filter((o) => o.key !== p.key),
                    },
                    "",
                  ),
                )}
                <span>{p.angle}°</span>
              </div>
              {photoKey === p.key && (
                <button
                  className="originalPhoto"
                  onClick={() => setPhotoKey("")}
                  aria-label="Kataloq fotosunu bağla"
                >
                  <Photo x={product} />
                  <small>Kataloq fotosu</small>
                </button>
              )}
            </motion.div>
          )}
          {invalid && <div className="blocked">Bu yer doludur</div>}
          {mode === "3D" && (
            <div className="zoomGroup">
              <button
                className="tool"
                title="Yaxınlaşdır"
                aria-label="Yaxınlaşdır"
                onClick={closer}
              >
                <Plus />
              </button>
              <button
                className="tool"
                title="Uzaqlaşdır"
                aria-label="Uzaqlaşdır"
                onClick={farther}
              >
                <Minus />
              </button>
              <button
                className="tool"
                title="Görünüşü sıfırla"
                aria-label="Görünüşü sıfırla"
                onClick={resetCamera}
              >
                <Maximize />
              </button>
            </div>
          )}
          {walk && (
            <>
              <button className="leaveWalk" onClick={() => changeMode("3D")}>
                <ArrowLeft />
                Studiyaya qayıt
              </button>
              <div className="walkLights">
                {[Sun, Sunset, Moon].map((Icon, i) => (
                  <button
                    key={i}
                    aria-pressed={room.light === i}
                    aria-label={["Gündüz", "Axşam", "Gecə"][i]}
                    onClick={() => commit({ ...room, light: i })}
                  >
                    <Icon />
                  </button>
                ))}
              </div>
              {reference && <CompareRoom url={reference} />}
              <div className="walkTip">
                <span>WASD ilə gəzin · Q və E ilə dönün · </span>Baxmaq üçün
                sürüşdürün
                <br />
                Getmək üçün döşəməyə toxunun
              </div>
              <div
                aria-label="Hərəkət"
                className="joystick"
                onLostPointerCapture={() => {
                  stick.current = { x: 0, z: 0 };
                }}
                onPointerDown={moveStick}
                onPointerMove={moveStick}
                onPointerUp={moveStick}
                onPointerCancel={moveStick}
              >
                <span />
              </div>
            </>
          )}
          <div className="modes">
            {modes.map((m, i) => {
              const Icon = [Grid2X2, Box, Footprints][i];
              return (
                <button
                  key={m}
                  aria-pressed={mode === m}
                  disabled={noGL && i > 0}
                  onClick={() => changeMode(m)}
                >
                  <Icon />
                  {m}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <Drawer.Root open={drawer} onOpenChange={show} handleOnly>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-40 bg-black/20" />
          <Drawer.Content aria-describedby={undefined} className="studioSheet">
            <Drawer.Handle />
            <Drawer.Title className="sr-only">{tabs[tab]}</Drawer.Title>
            {tray}
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
      <Dialog open={!!modal} onOpenChange={(v) => !v && open("")}>
        <DialogContent className="panel" aria-describedby={undefined}>
          <DialogTitle>{modal}</DialogTitle>
          {modal === "Layihələrim" ? (
            <>
              {records.map((r) => (
                <button
                  className="lightChoice"
                  key={r.id}
                  onClick={() => openDesign(r)}
                >
                  <FolderOpen />
                  {r.room.name}{" "}
                  <small>
                    {r.room.objects.length} mebel ·{" "}
                    {new Date(r.modified).toLocaleDateString("az-AZ")}
                  </small>
                </button>
              ))}
              {!records.length && <p>Bu brauzerdə saxlanmış layihə yoxdur.</p>}
              <Button onClick={() => go("A01")}>Yeni otaq</Button>
            </>
          ) : (
            <form
              className="stack"
              onSubmit={async (e) => {
                const f = form(e);
                const id = recordId && !f.copy ? recordId : crypto.randomUUID(),
                  design = { ...room, name: f.name };
                try {
                  await projects({ id, room: design, modified: Date.now() });
                  setId(id);
                  useStudio.setState({ room: design });
                  toast.success("Layihə bu brauzerdə saxlanıldı.");
                  open("");
                } catch {
                  toast.error("Layihəni saxlamaq mümkün olmadı.");
                }
              }}
            >
              <Field name="name" label="Layihənin adı" value={room.name} />
              {recordId && (
                <label>
                  <input type="checkbox" name="copy" /> Yeni nüsxə saxla
                </label>
              )}
              <Button>Saxla</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
