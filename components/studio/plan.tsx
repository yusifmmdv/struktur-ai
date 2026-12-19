import { useEffect, useImperativeHandle, useRef, type RefObject } from "react";
import { fixtures, place, type Piece } from "@/lib/space";
import { finishDrag, select, useStudio } from "./state";
import type { CameraTools } from "./scene";
import { useDemo } from "@/lib/demo";
export default function Plan({
  tools,
}: {
  tools: RefObject<CameraTools | null>;
}) {
  const { room, selected, preview, invalid } = useStudio(),
    { all } = useDemo();
  const { w, d } = room,
    svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ p: Piece; x: number; z: number } | null>(null);
  function world(x: number, y: number) {
    const pt = new DOMPoint(x, y).matrixTransform(
      svg.current!.getScreenCTM()!.inverse(),
    );
    return { x: pt.x, z: pt.y };
  }
  useImperativeHandle(
    tools,
    () => ({ home: () => {}, zoom: () => {}, drop: world }),
    [],
  );
  useEffect(() => () => finishDrag(true), []);
  const font = Math.max(w, d) / 34;
  return (
    <svg
      ref={svg}
      className="blueprint"
      viewBox={[
        -w / 2 - font * 4,
        -d / 2 - font * 4,
        w + 8 * font,
        d + 8 * font,
      ].join(" ")}
      onPointerDown={() => select("")}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const { p, x, z } = drag.current,
          point = world(e.clientX, e.clientY);
        const next = place(room, p, point.x - x, point.z - z);
        useStudio.setState({
          invalid: !next,
          preview: next || { ...p, x: point.x - x, z: point.z - z },
        });
      }}
      onPointerUp={() => {
        drag.current = null;
        finishDrag();
      }}
      onPointerCancel={() => {
        drag.current = null;
        finishDrag(true);
      }}
    >
      <defs>
        <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
          <rect width="25" height="25" fill="#fff" />
          <path d="M0 25V0H25" stroke="#dddcd6" fill="none" />
        </pattern>
      </defs>
      <rect
        x={-w / 2}
        y={-d / 2}
        width={w}
        height={d}
        stroke="#373832"
        strokeWidth="5"
        fill="url(#grid)"
      />
      <g fontSize={font} textAnchor="middle" fill="#4a514d">
        <text y={-d / 2 - font}>{w} sm</text>
        <text transform="rotate(-90)" y={-w / 2 - font}>
          {d} sm
        </text>
      </g>
      {fixtures(room).map((f) => (
        <rect
          key={f.key}
          x={f.x - f.w / 2}
          y={f.z - f.d / 2}
          width={f.w}
          height={f.d}
          rx={f.key === "plant" ? 21 : 2}
          fill={f.key === "plant" ? "#96a083" : "#99785d"}
        >
          <title>{f.key === "plant" ? "Bitki" : "TV altlığı"}</title>
        </rect>
      ))}
      {room.objects.map((item) => {
        const p = preview?.key === item.key ? preview : item,
          active = selected === item.key;
        return (
          <g
            key={p.key}
            transform={`translate(${p.x} ${p.z}) rotate(${-p.angle})`}
            style={{ cursor: "grab" }}
            onPointerDown={(e) => {
              e.stopPropagation();
              select(item.key);
              e.currentTarget.setPointerCapture(e.pointerId);
              const pos = world(e.clientX, e.clientY);
              drag.current = { p: item, x: pos.x - p.x, z: pos.z - p.z };
            }}
          >
            <rect
              x={-p.w / 2}
              y={-p.d / 2}
              width={p.w}
              height={p.d}
              rx={
                [0, 10].includes(p.id)
                  ? p.w / 2
                  : p.id === 7
                    ? p.d / 2
                    : p.id === 12
                      ? 10
                      : 5
              }
              fill={active ? (invalid ? "#ef9c85" : "#ffdbb1") : "#e8e3db"}
              stroke={active ? "#a05324" : "#988c80"}
              strokeWidth="2"
            />
            <path d={`M-5 ${p.d / 2 - 7}h10l-5 5z`} fill="#765944" />
            <text
              fontSize={Math.min(12, p.w / 4, p.d / 3)}
              textAnchor="middle"
              dy=".3em"
              pointerEvents="none"
            >
              {all[p.id]?.name.split(" · ")[0]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
