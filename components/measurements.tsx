import { useState } from "react";
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "./ui/dialog";
import { type Product } from "@/lib/demo";
import { Box } from "lucide-react";

export function Measurements({ x }: { x: Product }) {
  const [angle, setAngle] = useState(32);
  const rad = (angle * Math.PI) / 180;
  const width = x.w * Math.cos(rad),
    depth = x.d * Math.sin(rad);
  const rise = x.w * Math.sin(rad) * 0.38,
    side = x.d * Math.cos(rad) * 0.38;
  const scale = Math.min(310 / (width + depth), 205 / (rise + side + x.h));
  const l = (420 - scale * (width + depth)) / 2,
    top = (270 - scale * (rise + side + x.h)) / 2;
  const w = width * scale,
    d = depth * scale,
    h = x.h * scale,
    u = rise * scale,
    v = side * scale;
  const y = top + v;
  return (
    <Dialog>
      <DialogTrigger>
        <Box />
        3D ölçü
      </DialogTrigger>
      <DialogContent className="panel" aria-describedby={undefined}>
        <DialogTitle>{x.name} · Ölçü sxemi</DialogTitle>
        <svg
          viewBox="0 0 420 270"
          className="measure"
          role="img"
          aria-label={x.size}
        >
          <g stroke="#905d3c" strokeLinejoin="round">
            <path d={`M${l} ${y}l${w} ${u}v${h}l${-w} ${-u}Z`} fill="#edd2b7" />
            <path
              d={`M${l + w} ${y + u}l${d} ${-v}v${h}l${-d} ${v}Z`}
              fill="#b47e54"
            />
            <path
              d={`M${l} ${y}l${d} ${-v}l${w} ${u}l${-d} ${v}Z`}
              fill="#fae9d6"
            />
          </g>
          <g textAnchor="middle" fontSize="13" fill="#492d1b">
            <text x={l + w / 2} y={y + u / 2 + h + 20}>
              {x.w} sm
            </text>
            <text x={l + w + d / 2 + 9} y={y + u + h - v / 2 + 19}>
              {x.d} sm
            </text>
            <text x={l - 28} y={y + h / 2}>
              {x.h} sm
            </text>
          </g>
        </svg>
        <label>
          Baxış bucağı
          <input
            type="range"
            min="0"
            max="90"
            value={angle}
            onChange={(e) => setAngle(+e.target.value)}
            className="block w-full my-3 accent-amber-900"
          />
        </label>
        <small>
          En × dərinlik × hündürlük · {x.size}. Sxem mebelin tutduğu həcmi
          göstərir.
        </small>
      </DialogContent>
    </Dialog>
  );
}
