"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Footprints,
  ImagePlus,
  LockKeyhole,
  ScanLine,
  Trash2,
  Video,
  X,
  FolderOpen,
} from "lucide-react";
import { toast } from "sonner";
import { Brand, Photo } from "../common";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Brief } from "./brief";
import { useDemo, go } from "@/lib/demo";
import { redesign } from "@/lib/redesign";
import { floors, walls, type Design } from "@/lib/space";
import {
  limit,
  suggested,
  photoFile,
  snapshot,
  videoFrames,
  type Shot,
} from "@/lib/capture";
import { blank } from "./state";
import "./scan.css";

const steps = ["Çəkiliş", "Ölçülər", "Dizayn"];
const sample: Shot = { url: "/room.png", wall: 0, floor: 0 };
const rooms = ["Qonaq otağı", "Yataq otağı", "Yemək otağı", "İş otağı"];

function Capture({
  add,
  count,
  preview,
  onBusy,
}: {
  onBusy: (value: boolean) => void;
  add: (frames: Shot[]) => void;
  count: number;
  preview: Shot | undefined;
}) {
  const player = useRef<HTMLVideoElement>(null);
  const media = useRef<MediaStream | null>(null);
  const task = useRef<AbortController | null>(null);
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState("");
  useEffect(() => {
    onBusy(Boolean(busy));
  }, [onBusy, busy]);
  const [warning, warn] = useState("");
  const [ready, setReady] = useState(false);
  const [facing, face] = useState(0);
  function stop() {
    media.current?.getTracks().forEach((t) => t.stop());
    media.current = null;
    if (player.current) player.current.srcObject = null;
    setActive(false);
    setReady(false);
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    const stream = media;
    const job = task;
    return () => {
      document.removeEventListener("visibilitychange", hide);
      stream.current?.getTracks().forEach((t) => t.stop());
      job.current?.abort();
    };
  }, []);
  function cancel() {
    task.current?.abort();
    setBusy("");
    stop();
  }
  async function camera() {
    const pending = new AbortController();
    task.current = pending;
    warn("");
    if (!navigator.mediaDevices?.getUserMedia) {
      warn(
        "Kamera üçün HTTPS və ya localhost lazımdır. Telefonunuzdan foto və ya video seçə bilərsiniz.",
      );
      return;
    }
    setBusy("Kamera açılır…");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });
      if (!player.current || pending.signal.aborted || document.hidden) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      media.current = stream;
      setActive(true);
      player.current.srcObject = stream;
      stream.getVideoTracks()[0].onended = stop;
      await player.current.play();
    } catch {
      if (!pending.signal.aborted) {
        stop();
        warn(
          "Kamera açılmadı. Kamera icazəsini yoxlayın və ya qalereyadan fayl seçin.",
        );
      }
    } finally {
      if (!pending.signal.aborted) setBusy("");
    }
  }
  async function importMedia(files: File[]) {
    if (!files.length) return;
    const job = new AbortController();
    task.current = job;
    warn("");
    const available = limit - count;
    if (files.length > available)
      return warn("Bu çəkilişə daha " + available + " kadr əlavə etmək olar.");
    const video = files.some(
      (f) => f.type.startsWith("video/") || /\.(mov|mp4|webm)$/i.test(f.name),
    );
    if (video && files.length !== 1)
      return warn("Hər dəfə bir video və ya bir neçə foto seçin.");
    try {
      const result: Shot[] = [];
      if (video) {
        const n = Math.min(available, suggested);
        setBusy("Video açılır…");
        result.push(
          ...(await videoFrames(files[0], n, job.signal, (i) =>
            setBusy("Kadrlar seçilir · " + i + "/" + n),
          )),
        );
      } else {
        for (const f of files) {
          job.signal.throwIfAborted();
          setBusy(
            "Fotolar açılır · " + (result.length + 1) + "/" + files.length,
          );
          result.push(await photoFile(f));
        }
      }
      if (!job.signal.aborted) add(result);
    } catch (e) {
      if (!job.signal.aborted)
        warn(
          e instanceof Error && !(e instanceof DOMException)
            ? e.message
            : "Fayl oxunmadı. JPG, PNG, WebP və ya MP4 seçin.",
        );
    } finally {
      if (!job.signal.aborted) setBusy("");
    }
  }
  function shoot() {
    const video = player.current;
    if (!video || !ready || count >= limit) return;
    try {
      add([snapshot(video, video.videoWidth, video.videoHeight)]);
      if (count + 1 >= limit) stop();
      face((i) => i + 1);
    } catch {
      warn("Kadr alınmadı. Yenidən cəhd edin.");
    }
  }
  const field = useRef<HTMLInputElement>(null);
  return (
    <>
      <div
        className={"viewfinder" + (preview ? " hasFrame" : "")}
        style={{ backgroundImage: "url(" + (preview || sample).url + ")" }}
      >
        <video
          ref={player}
          muted
          playsInline
          autoPlay
          hidden={!active}
          onPlaying={() => setReady(true)}
        />
        <div className="finderMarks" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="captureStatus">
          <ScanLine />
          {active
            ? "Canlı kamera"
            : preview?.url === sample.url || !preview
              ? "Nümunə otaq"
              : "Seçilmiş kadr"}
        </div>
        {active && (
          <button type="button" className="endCamera" onClick={stop}>
            <X />
            Bağla
          </button>
        )}
        {active && !busy && (
          <div className="shutterBar">
            <span>
              {count >= suggested
                ? "Çəkilişi bitirə bilərsiniz"
                : !count
                  ? "İlk kadrı çəkin"
                  : "Bir az sağa dönün · " + count + "/" + suggested}
            </span>
            <button
              className="shutter"
              key={facing}
              type="button"
              aria-label="Kadr çək"
              disabled={!ready}
              onClick={shoot}
            />
          </div>
        )}
        {!!busy && (
          <div className="captureBusy" role="status">
            {busy}
            <button type="button" onClick={cancel}>
              Ləğv et
            </button>
          </div>
        )}
        {!active && !busy && !count && !preview && (
          <button
            type="button"
            className="sampleUse"
            onClick={() => add([sample])}
          >
            Nümunə ilə sına <ArrowRight />
          </button>
        )}
      </div>
      <input
        className="sr-only"
        ref={field}
        type="file"
        multiple
        aria-label="Foto və ya video seç"
        accept="image/jpeg,image/png,image/webp,video/*"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          e.target.value = "";
          void importMedia(files);
        }}
      />
      {!busy && !active && count < limit && (
        <div className="captureActions">
          <Button type="button" onClick={camera}>
            <Camera />
            Kameranı aç
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => field.current?.click()}
          >
            <ImagePlus />
            Foto və ya video
          </Button>
        </div>
      )}
      {warning && (
        <p role="alert" className="captureError">
          {warning}
        </p>
      )}
    </>
  );
}

function FloorSketch({ room }: { room: Design }) {
  let { w, d } = room;
  w = Math.max(1, Math.min(2000, w));
  d = Math.max(1, Math.min(2000, d));
  const scale = Math.min(480 / w, 315 / d);
  const width = w * scale,
    height = d * scale;
  return (
    <svg
      className="floorSketch"
      viewBox="0 0 620 405"
      aria-label="Otağın ölçülərinə uyğun plan"
    >
      <defs>
        <pattern
          id="scanGrid"
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 16V0H16" stroke="#e6dfd3" fill="none" />
        </pattern>
      </defs>
      <g transform={`translate(${310 - width / 2},${212 - height / 2})`}>
        <rect
          width={width}
          height={height}
          fill="url(#scanGrid)"
          stroke="#453a30"
          strokeWidth="6"
        />
        <path
          d={`M0 ${height * 0.16}v${height * 0.68}`}
          stroke="#b1cdca"
          strokeWidth="7"
        />
        <path
          d={`M${width * 0.17} ${height}h${width * 0.18}`}
          stroke="#faf8f2"
          strokeWidth="7"
        />
        <g fontSize="16" textAnchor="middle" fill="#645548">
          <text x={width / 2} y="-16">
            {w} sm
          </text>
          <text transform={`translate(-16,${height / 2}) rotate(-90)`}>
            {d} sm
          </text>
        </g>
        <text
          x={width / 2}
          y={height / 2}
          textAnchor="middle"
          fill="#473b31"
          fontSize="22"
        >
          {((w * d) / 10000).toFixed(1)} m²
        </text>
      </g>
    </svg>
  );
}

export default function Scan() {
  const { live, all, setScan, scan, detail } = useDemo();
  const saved = detail === "edit" ? scan : null;
  const [step, stepTo] = useState(saved ? 2 : 0);
  const [shots, setShots] = useState<Shot[]>(saved?.shots || []);
  const [selected, select] = useState(saved?.selected || 0);
  const [brief, write] = useState(saved?.brief || "");
  const [base, setBase] = useState<Design>(saved?.design || blank);
  const [plan, setPlan] = useState<Design | null>(null);
  const [busy, setBusy] = useState(false);
  const resultForm = useRef<HTMLFormElement>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (plan)
      resultForm.current?.lastElementChild?.scrollIntoView({
        block: "nearest",
      });
  }, [plan]);
  const current = shots[selected];
  function move(n: number) {
    stepTo(n);
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      stepHeading.current?.focus({ preventScroll: true }),
    );
  }
  function add(frames: Shot[]) {
    const old = shots[0]?.url === sample.url ? [] : shots;
    setShots([...old, ...frames]);
    select(frames.length === 1 ? old.length : 0);
  }
  function remove() {
    setShots(shots.filter((_, i) => i !== selected));
    select(Math.max(0, selected - 1));
  }
  function generate() {
    if (!brief.trim())
      return toast.error("Dizaynı təsvir edin və ya nümunə seçin.");
    if (base.budget < 1) return toast.error("Büdcəni daxil edin.");
    const result = redesign(
      { ...base, objects: [], wall: current.wall, floor: current.floor },
      brief,
      live,
    );
    if (!result.recognized)
      return toast("Bu istək tanınmadı. Nümunələrdən birini sınayın.");
    if (!result.room.objects.length)
      return toast("Uyğun mebel tapılmadı. Ölçüləri və büdcəni yoxlayın.");
    if (result.skipped.length)
      toast(
        "Ölçü, stok və ya büdcəyə görə əlavə edilmədi — " +
          Array.from(
            new Set(result.skipped.map((id) => all[id]?.name.split(" · ")[0])),
          ).join(", "),
      );
    setPlan(result.room);
  }
  function enter() {
    if (!plan) return;
    setScan({ shots, selected, design: plan, brief });
    go("A03/tour");
  }
  const price = plan?.objects.reduce((sum, p) => sum + all[p.id].price, 0);
  const sampleOnly = current?.url === sample.url;
  return (
    <div className="scanPage">
      <div className="scanHead">
        <Brand />
        <ol>
          {steps.map((title, i) => (
            <li key={title} aria-current={step === i ? "step" : undefined}>
              <button
                disabled={i >= step}
                onClick={() => {
                  setPlan(null);
                  move(i);
                }}
              >
                <span>{i < step ? <Check /> : i + 1}</span>
                {title}
              </button>
            </li>
          ))}
        </ol>
        <button onClick={() => go("A01")} aria-label="Skanı bağla">
          <X />
        </button>
      </div>
      <div className="scanLayout">
        <div className="scanVisual">
          {step === 0 ? (
            <Capture
              add={add}
              count={sampleOnly ? 0 : shots.length}
              preview={current}
              onBusy={setBusy}
            />
          ) : step === 1 ? (
            <FloorSketch room={base} />
          ) : (
            <div
              className="viewfinder hasFrame"
              style={{ backgroundImage: "url(" + current.url + ")" }}
            >
              <div className="captureStatus">
                {sampleOnly ? "Nümunə otaq" : "İlkin foto"}
              </div>
            </div>
          )}
          {shots.length > 0 && step !== 1 && (
            <div className="scanReel" inert={busy}>
              <button
                aria-label="Əvvəlki kadr"
                disabled={selected === 0}
                onClick={() => {
                  select(selected - 1);
                  setPlan(null);
                }}
              >
                <ChevronLeft />
              </button>
              <div className="scanFrames">
                {shots.map((s, i) => (
                  <button
                    key={i}
                    aria-label={"Kadr " + (i + 1)}
                    aria-pressed={i === selected}
                    style={{ backgroundImage: "url(" + s.url + ")" }}
                    onClick={() => {
                      select(i);
                      setPlan(null);
                    }}
                  />
                ))}
              </div>
              <button
                aria-label="Növbəti kadr"
                disabled={selected === shots.length - 1}
                onClick={() => {
                  select(selected + 1);
                  setPlan(null);
                }}
              >
                <ChevronRight />
              </button>
              {step === 0 && (
                <button aria-label="Kadrı sil" onClick={remove}>
                  <Trash2 />
                </button>
              )}
            </div>
          )}
        </div>
        <form
          ref={resultForm}
          className="scanForm"
          onSubmit={(e) => {
            e.preventDefault();
            if (step === 0) {
              if (current && !busy) move(1);
              return;
            }
            if (step === 1) {
              move(2);
              return;
            }
            if (plan) enter();
            else generate();
          }}
        >
          {step > 0 && (
            <button
              className="scanBack"
              type="button"
              onClick={() => {
                setPlan(null);
                move(step - 1);
              }}
            >
              <ArrowLeft />
              Geri
            </button>
          )}
          <h1 ref={stepHeading} tabIndex={-1}>
            {["Otağı skan et", "Ölçüləri təsdiqlə", "Otağı yenilə"][step]}
          </h1>
          {step === 0 ? (
            <>
              <p>
                Telefonu göz səviyyəsində saxlayıb yavaşca dönün. Qonşu
                kadrlarda eyni əşyaların bir hissəsi görünsün.
              </p>
              <div className="scanTrack">
                <div>
                  {Array.from({ length: suggested }, (_, i) => (
                    <i key={i} className={i < shots.length ? "taken" : ""} />
                  ))}
                </div>
                <b aria-live="polite">{shots.length} kadr</b> ·{" "}
                {sampleOnly
                  ? "nümunə"
                  : shots.length >= 8
                    ? "çəkiliş hazırdır"
                    : "8 kadr tövsiyə olunur"}
              </div>
              <div className="scanHints">
                <span>
                  <Camera />
                  Bir foto ilə də başlamaq olar. Ən çox 16 kadr seçin.
                </span>
                <span>
                  <Video />
                  Videodan 8 kadr avtomatik seçilir.
                </span>
                <span>
                  <LockKeyhole />
                  Foto və video cihazda qalır.
                </span>
              </div>
              <small>
                Demo seçilmiş kadrdan rəngləri götürür. Otağın formasını növbəti
                addımda daxil edəcəyiniz ölçülər müəyyən edir.
              </small>
              <Button disabled={!current || busy}>
                Ölçülərə keç <ArrowRight />
              </Button>
              <div className="scanExtras">
                <button type="button" onClick={() => go("A03/example")}>
                  Hazır otaq
                </button>
                <button type="button" onClick={() => go("A03/library")}>
                  <FolderOpen />
                  Layihələrim
                </button>
              </div>
            </>
          ) : step === 1 ? (
            <>
              <p>
                Santimetrlə daxil edin. Başlanğıc ölçülər nümunədir. Pəncərə və
                qapının yeri şablona əsaslanır.
              </p>
              <label>
                Otaq
                <select
                  value={base.name}
                  onChange={(e) => setBase({ ...base, name: e.target.value })}
                >
                  {rooms.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
              <div className="scanSizes">
                {(["w", "d", "h"] as const).map((k, i) => (
                  <label key={k}>
                    {["En", "Uzunluq", "Hündürlük"][i]}
                    <Input
                      type="number"
                      min={i === 2 ? 200 : 150}
                      max={i === 2 ? 600 : 2000}
                      required
                      value={base[k] || ""}
                      onChange={(e) =>
                        setBase({ ...base, [k]: +e.target.value })
                      }
                    />
                  </label>
                ))}
              </div>
              <div className="scanPalette">
                <span style={{ background: walls[current.wall] }} /> Divar{" "}
                <span style={{ background: floors[current.floor] }} /> Döşəmə
              </div>
              <Button>
                Dizaynı təsvir et <ArrowRight />
              </Button>
            </>
          ) : (
            <>
              <p>
                {base.name} · {base.w} × {base.d} × {base.h} sm
              </p>
              <Brief
                value={brief}
                change={(s) => {
                  write(s);
                  setPlan(null);
                }}
              />
              <label>
                Büdcə, ₼
                <Input
                  type="number"
                  required
                  min={1}
                  value={base.budget || ""}
                  onChange={(e) => {
                    setBase({ ...base, budget: +e.target.value });
                    setPlan(null);
                  }}
                />
              </label>
              {plan && (
                <div className="scanResult" role="status">
                  <b>
                    {plan.objects.length} mebel · {price} ₼
                  </b>
                  <div>
                    {plan.objects.map((p) => (
                      <span key={p.key} title={all[p.id].name}>
                        <Photo x={all[p.id]} />
                        {all[p.id].name.split(" · ")[0]}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <Button>
                {plan ? (
                  <>
                    <Footprints />
                    Yeni otaqda gəz
                  </>
                ) : (
                  <>
                    Dizaynı hazırla <ArrowRight />
                  </>
                )}
              </Button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
