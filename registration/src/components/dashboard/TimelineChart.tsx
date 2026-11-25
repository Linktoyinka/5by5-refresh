"use client";

import { useEffect, useRef, useState } from "react";
import type { DayPoint } from "@/lib/analytics";

const PAD = { top: 16, right: 12, bottom: 30, left: 44 };

const monthDay = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "UTC" });
const longDate = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-CA", { weekday: "short", month: "long", day: "numeric", timeZone: "UTC" });

function niceMax(v: number) {
  const step = v > 500 ? 200 : v > 200 ? 100 : 50;
  return Math.max(step, Math.ceil(v / step) * step);
}

/**
 * Registrations to date: one series, so no legend; the title names it.
 * Hover or arrow keys move a crosshair; a table view sits underneath.
 */
export function TimelineChart({ points, notes }: { points: DayPoint[]; notes: Array<{ date: string; label: string }> }) {
  const [active, setActive] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  // The viewBox follows the real width, so axis text stays 12px on a phone and on a wide screen.
  const [W, setW] = useState(800);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(300, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = W < 560 ? 220 : 280;
  if (!points.length) return null;

  const max = niceMax(points[points.length - 1].total);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const x = (i: number) => PAD.left + (i / Math.max(1, points.length - 1)) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - v / max) * (H - PAD.top - PAD.bottom);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.total).toFixed(1)}`).join("");
  const area = `${line}L${x(points.length - 1).toFixed(1)} ${y(0)}L${x(0).toFixed(1)} ${y(0)}Z`;
  const monthTicks = points
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.date.endsWith("-01") || (W >= 560 && p.date.endsWith("-15")));

  function fromPointer(e: React.PointerEvent<SVGRectElement>) {
    const box = svgRef.current!.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    const i = Math.round(((px - PAD.left) / (W - PAD.left - PAD.right)) * (points.length - 1));
    setActive(Math.max(0, Math.min(points.length - 1, i)));
  }

  function onKey(e: React.KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "PageUp" ? 7 : e.key === "PageDown" ? -7 : 0;
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setActive(e.key === "Home" ? 0 : points.length - 1);
      return;
    }
    if (!step) return;
    e.preventDefault();
    setActive((a) => Math.max(0, Math.min(points.length - 1, (a ?? points.length - 1) + step)));
  }

  const a = active !== null ? points[active] : null;
  const tipLeft = active !== null ? (x(active) / W) * 100 : 0;

  return (
    <div>
      <div className="relative" ref={wrapRef}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full touch-pan-y"
          role="img"
          aria-label={`Registrations to date, from ${monthDay(points[0].date)} to ${monthDay(points[points.length - 1].date)}: ${points[points.length - 1].total} attendees. Use the arrow keys to read each day.`}
          tabIndex={0}
          onKeyDown={onKey}
          onBlur={() => setActive(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#e3e6ec" strokeWidth={1} />
              <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize={12} fill="#646b75">
                {t}
              </text>
            </g>
          ))}
          {monthTicks.map(({ p, i }) => (
            <text key={p.date} x={x(i)} y={H - 8} textAnchor="middle" fontSize={12} fill="#646b75">
              {monthDay(p.date)}
            </text>
          ))}
          <path d={area} fill="#222a35" fillOpacity={0.07} />
          <path d={line} fill="none" stroke="#222a35" strokeWidth={2} strokeLinejoin="round" />
          {notes.map((n) => {
            const i = points.findIndex((p) => p.date === n.date);
            if (i < 0) return null;
            return (
              <g key={n.date}>
                <circle cx={x(i)} cy={y(points[i].total)} r={4} fill="#4d6b10" stroke="#fff" strokeWidth={2} />
                <text
                  x={x(i) > W / 2 ? x(i) - 10 : x(i) + 10}
                  y={y(points[i].total) - 10}
                  textAnchor={x(i) > W / 2 ? "end" : "start"}
                  fontSize={12}
                  fill="#222a35"
                  stroke="#fff"
                  strokeWidth={4}
                  paintOrder="stroke"
                >
                  {n.label}
                </text>
              </g>
            );
          })}
          {a && active !== null && (
            <g pointerEvents="none">
              <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} stroke="#646b75" strokeWidth={1} strokeDasharray="3 3" />
              <circle cx={x(active)} cy={y(a.total)} r={5} fill="#222a35" stroke="#fff" strokeWidth={2} />
            </g>
          )}
          <rect
            x={PAD.left}
            y={PAD.top}
            width={W - PAD.left - PAD.right}
            height={H - PAD.top - PAD.bottom}
            fill="transparent"
            onPointerMove={fromPointer}
            onPointerDown={fromPointer}
            onPointerLeave={() => setActive(null)}
          />
        </svg>
        {a && (
          <div
            className="pointer-events-none absolute top-2 z-10 w-max -translate-x-1/2 rounded-[6px] bg-navy px-3 py-2 text-sm text-white shadow-lg"
            style={{ left: `clamp(80px, ${tipLeft}%, calc(100% - 80px))` }}
          >
            <p className="font-medium">{longDate(a.date)}</p>
            <p className="tabular text-white/80">
              {a.added} registered, {a.total} to date
            </p>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {a ? `${longDate(a.date)}: ${a.added} registered, ${a.total} to date.` : ""}
        </p>
      </div>
      <details className="mt-2 text-[15px]">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-medium text-green-ink">Show as a table</summary>
        <div className="max-h-64 overflow-y-auto border-y border-line">
          <table className="tabular w-full text-left text-sm">
            <caption className="sr-only">Attendees registered per day</caption>
            <thead className="sticky top-0 bg-white">
              <tr>
                <th scope="col" className="py-1.5 font-medium">Date</th>
                <th scope="col" className="py-1.5 text-right font-medium">Registered</th>
                <th scope="col" className="py-1.5 text-right font-medium">To date</th>
              </tr>
            </thead>
            <tbody>
              {points.filter((p) => p.added > 0).map((p) => (
                <tr key={p.date} className="border-t border-line">
                  <td className="py-1">{longDate(p.date)}</td>
                  <td className="py-1 text-right">{p.added}</td>
                  <td className="py-1 text-right">{p.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
