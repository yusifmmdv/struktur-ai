import { HStack } from "@astryxdesign/core/HStack";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Slider } from "@astryxdesign/core/Slider";
import { Theme, defineTheme } from "@astryxdesign/core/theme";
import { useEffect, useRef, useState } from "react";
import {
  Camera,
  MoveUpRight,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  ScanLine,
} from "lucide-react";
import { LinkBtn } from "./common";

const duration = 15000;
const playbackTheme = defineTheme({
  name: "struktur-film",
  color: { accent: "#c8956f", neutralStyle: "warm" },
  radius: { base: 5, multiplier: 1 },
});
const chapters = [
  {
    at: 0,
    preview: 0,
    label: "Çəkiliş",
    caption: "Kameranı otağa yönəldin.",
    icon: Camera,
  },
  {
    at: 4200,
    preview: 7600,
    label: "Ölçülü plan",
    caption: "Divarları və ölçüləri plan üzərində görün.",
    icon: Ruler,
  },
  {
    at: 9500,
    preview: 11000,
    label: "Gəzinti",
    caption: "Yeni görünüşə göz səviyyəsindən baxın.",
    icon: MoveUpRight,
  },
];

function timestamp(ms: number) {
  return "0:" + String(Math.floor(ms / 1000)).padStart(2, "0");
}

function FilmPlan() {
  return (
    <svg
      viewBox="0 0 440 232"
      className="filmBlueprint"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <g className="filmPlanWalls" strokeWidth="3" strokeLinecap="round">
        <path pathLength="1" d="M93 187V40H356V187H93Z" />
        <path
          pathLength="1"
          d="M115 40h56m52 0h107M356 62v75"
          strokeWidth="6"
        />
      </g>
      <g className="filmPlanFurniture" strokeWidth="1.6">
        <rect x="131" y="58" width="136" height="45" rx="9" />
        <path d="M143 103V68h112v35m-56-35v35" />
        <rect x="156" y="122" width="100" height="40" rx="19" />
        <path d="M166 142h80m-40-10v20" opacity=".35" />
        <g transform="translate(300 130) rotate(-32)">
          <rect x="-20" y="-24" width="40" height="48" rx="8" />
          <rect x="-14" y="-17" width="28" height="30" rx="5" />
        </g>
        <circle cx="111" cy="65" r="13" />
      </g>
      <g className="filmMeasurements" strokeWidth="1">
        <path d="M93 19v12m263-12v12M93 25h263M72 40h12m-12 147h12m-6-147v147" />
        <g stroke="none" fill="currentColor" textAnchor="middle" fontSize="11">
          <text x="224" y="18">
            520 sm
          </text>
          <text transform="translate(65 115) rotate(-90)">410 sm</text>
        </g>
      </g>
      <g className="filmCameraRoute" stroke="#ffdfac" strokeLinecap="round">
        <path d="M169 202 185 177l44 39" opacity=".4" />
        <path
          pathLength="1"
          d="M169 202Q185 177 224 171"
          strokeWidth="1.5"
          strokeDasharray=".05 .04"
        />
        <circle cx="169" cy="202" r="4.5" fill="#ffdfac" />
      </g>
    </svg>
  );
}

export function RoomTutorial() {
  const stage = useRef<HTMLDivElement>(null);
  const time = useRef(0);
  const command = useRef<
    ((action: "toggle" | "seek", next?: number) => void) | null
  >(null);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const chapter =
    chapters.findLast((entry) => entry.at <= elapsed) ?? chapters[0];

  useEffect(() => {
    const target = stage.current;
    if (!target) return;
    const scene = target;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let intent = !motion.matches;
    let frame = 0;
    let previous: number | undefined;
    let displayed = -1;
    let painted = -1;

    function paint() {
      const frameTime = Math.floor(time.current / 33) * 33;
      if (painted !== frameTime || time.current === duration) {
        painted = frameTime;
        scene.style.setProperty("--film-seek", -time.current + "ms");
      }
      const rounded = Math.floor(time.current / 100) * 100;
      if (displayed !== rounded) {
        displayed = rounded;
        setElapsed(rounded);
      }
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = undefined;
      setPlaying(false);
    }
    function tick(now: number) {
      if (previous !== undefined)
        time.current = Math.min(duration, time.current + now - previous);
      previous = now;
      paint();
      if (time.current >= duration) {
        intent = false;
        stop();
      } else {
        frame = requestAnimationFrame(tick);
      }
    }
    function sync() {
      if (!intent || !visible || document.hidden || time.current >= duration) {
        if (frame) stop();
        return;
      }
      if (!frame) {
        frame = requestAnimationFrame(tick);
        setPlaying(true);
      }
    }
    command.current = (action, next = 0) => {
      if (action === "seek") {
        time.current = Math.max(0, Math.min(duration, next));
        intent = false;
      } else {
        if (time.current >= duration) time.current = 0;
        intent = !intent || !frame;
      }
      paint();
      sync();
    };
    function adjustMotion(event: MediaQueryListEvent) {
      if (event.matches) {
        intent = false;
        sync();
      }
    }
    paint();
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.55;
        sync();
      },
      { threshold: 0.55 },
    );
    observer.observe(scene);
    motion.addEventListener("change", adjustMotion);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", adjustMotion);
      document.removeEventListener("visibilitychange", sync);
      command.current = null;
    };
  }, []);

  const ended = elapsed === duration;
  const PlayIcon = ended ? RotateCcw : playing ? Pause : Play;
  const playLabel = ended
    ? "Yenidən oynat"
    : playing
      ? "Fasilə ver"
      : elapsed > 0
        ? "Davam et"
        : "Oynat";

  return (
    <section className="roomTutorial" aria-labelledby="tutorial-title">
      <div className="tutorialIntro">
        <h2 id="tutorial-title">Otağınızı yenidən dizayn edin</h2>
        <p>Bir otağın çəkilişdən 3D gəzintiyə keçidinə baxın.</p>
        <LinkBtn to="A01/scan">
          <ScanLine /> Öz otağımı qur
        </LinkBtn>
      </div>
      <div className="roomFilm" aria-label="15 saniyəlik otaq tutorialı">
        <div className="filmStage" ref={stage}>
          <div className="filmCapture" aria-hidden="true">
            <div className="filmPhoto" />
            <div className="filmViewfinder">
              <span />
              <span />
              <span />
              <span />
              <i />
            </div>
          </div>
          <div className="filmPlan" aria-hidden="true">
            <FilmPlan />
          </div>
          <div className="filmWalk" aria-hidden="true">
            <div className="filmWalkPhoto" />
            <div className="filmWalkMarker">
              <span />
            </div>
          </div>
          <div className="filmFlash" aria-hidden="true" />
          <p className="filmCaption">
            <chapter.icon aria-hidden /> <span>{chapter.caption}</span>
          </p>
        </div>
        <Theme theme={playbackTheme} mode="dark">
          <HStack className="filmControls" gap={2} vAlign="center">
            <IconButton
              label={playLabel}
              icon={<PlayIcon aria-hidden />}
              variant="secondary"
              onClick={() => command.current?.("toggle")}
            />
            <Slider
              label="Tutorialın vaxtı"
              isLabelHidden
              value={elapsed}
              min={0}
              max={duration}
              step={100}
              valueDisplay="none"
              formatValue={timestamp}
              containerClassName="filmScrub"
              onChange={(next: number | [number, number]) => {
                if (typeof next === "number") command.current?.("seek", next);
              }}
            />
            <span className="filmTime">{timestamp(elapsed)} / 0:15</span>
          </HStack>
        </Theme>
        <div
          className="filmChapters"
          role="group"
          aria-label="Tutorialın səhnələri"
        >
          {chapters.map(({ at, label, preview }) => (
            <button
              key={at}
              type="button"
              aria-pressed={at === chapter.at}
              onClick={() => command.current?.("seek", preview)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
