"use client";

import { useRef, type MouseEvent } from "react";
import type { LatLng } from "@/lib/types";

export interface MapZone {
  id: string;
  name: string;
  center: LatLng;
  radiusM: number;
  tone?: "default" | "selected" | "muted";
}
export interface MapPin {
  id: string;
  at: LatLng;
  label?: string;
  tone: "business" | "hotel" | "pending" | "user" | "dim";
  onClick?: () => void;
}

const W = 800;
const H = 480;
const M_PER_DEG = 111320;

const pinColor: Record<MapPin["tone"], string> = {
  business: "#B9502F",
  hotel: "#1F3A32",
  pending: "#C98A1B",
  user: "#2563EB",
  dim: "#8A8A82",
};

/**
 * Schematic map drawn from coordinates (no map tiles or external services).
 * Shows admin zones, business geofences and pins; optionally lets the user pick a point.
 */
export function GeoMap({
  zones = [],
  fences = [],
  pins = [],
  onPick,
  className = "",
  label = "Map",
  fit,
}: {
  /** Areas to frame; defaults to everything drawn. */
  fit?: { center: LatLng; radiusM: number }[];
  zones?: MapZone[];
  fences?: { center: LatLng; radiusM: number }[];
  pins?: MapPin[];
  onPick?: (p: LatLng) => void;
  className?: string;
  label?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);

  // Bounds that fit every circle and pin.
  const pts: { lat: number; lng: number; r: number }[] = fit?.length ? fit.map((f) => ({ ...f.center, r: f.radiusM })) : [
    ...zones.map((z) => ({ ...z.center, r: z.radiusM })),
    ...fences.map((f) => ({ ...f.center, r: f.radiusM })),
    ...pins.map((p) => ({ ...p.at, r: 150 })),
  ];
  if (!pts.length) pts.push({ lat: 22, lng: 79, r: 1_000_000 });
  const lat0 = pts.reduce((n, p) => n + p.lat, 0) / pts.length;
  const kx = Math.cos((lat0 * Math.PI) / 180);
  const minLat = Math.min(...pts.map((p) => p.lat - p.r / M_PER_DEG));
  const maxLat = Math.max(...pts.map((p) => p.lat + p.r / M_PER_DEG));
  const minLng = Math.min(...pts.map((p) => p.lng - p.r / (M_PER_DEG * kx)));
  const maxLng = Math.max(...pts.map((p) => p.lng + p.r / (M_PER_DEG * kx)));
  const spanX = Math.max((maxLng - minLng) * kx, 0.002) * 1.15;
  const spanY = Math.max(maxLat - minLat, 0.002) * 1.15;
  const scale = Math.min(W / spanX, H / spanY); // px per degree of latitude
  const cLat = (minLat + maxLat) / 2;
  const cLng = (minLng + maxLng) / 2;
  const x = (lng: number) => W / 2 + (lng - cLng) * kx * scale;
  const y = (lat: number) => H / 2 - (lat - cLat) * scale;
  const r = (m: number) => (m / M_PER_DEG) * scale;
  const toLatLng = (px: number, py: number): LatLng => ({ lat: +(cLat - (py - H / 2) / scale).toFixed(5), lng: +(cLng + (px - W / 2) / (kx * scale)).toFixed(5) });

  // Scale bar: a round distance close to a fifth of the width.
  const target = ((W / 5) / scale) * M_PER_DEG;
  const nice = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 50000].reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a));

  const pick = (e: MouseEvent<SVGSVGElement>) => {
    if (!onPick || !svg.current) return;
    const pt = svg.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.current.getScreenCTM()!.inverse());
    onPick(toLatLng(p.x, p.y));
  };

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={label}
      onClick={pick}
      className={`block h-auto w-full rounded-2xl bg-[#EFE9DE] ${onPick ? "cursor-crosshair" : ""} ${className}`}
    >
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#1B1D1A" strokeOpacity="0.05" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#grid)" />

      {zones.map((z) => (
        <g key={z.id}>
          <circle
            cx={x(z.center.lng)}
            cy={y(z.center.lat)}
            r={r(z.radiusM)}
            fill={z.tone === "selected" ? "#1F3A32" : "#1F3A32"}
            fillOpacity={z.tone === "selected" ? 0.14 : z.tone === "muted" ? 0.03 : 0.07}
            stroke="#1F3A32"
            strokeOpacity={z.tone === "muted" ? 0.25 : 0.55}
            strokeWidth={z.tone === "selected" ? 2.5 : 1.5}
          />
          <text x={x(z.center.lng)} y={y(z.center.lat) - r(z.radiusM) + 24} textAnchor="middle" className="fill-forest text-[20px] font-semibold" style={{ paintOrder: "stroke", stroke: "#EFE9DE", strokeWidth: 5 }}>
            {z.name}
          </text>
        </g>
      ))}

      {fences.map((f, i) => (
        <circle key={i} cx={x(f.center.lng)} cy={y(f.center.lat)} r={r(f.radiusM)} fill="#B9502F" fillOpacity={0.08} stroke="#B9502F" strokeDasharray="6 5" strokeWidth={1.5} />
      ))}

      {pins.map((p) => (
        <g key={p.id} onClick={p.onClick ? (e) => (e.stopPropagation(), p.onClick!()) : undefined} className={p.onClick ? "cursor-pointer" : undefined}>
          {p.tone === "user" && <circle cx={x(p.at.lng)} cy={y(p.at.lat)} r={14} fill="#2563EB" fillOpacity={0.18} />}
          <circle cx={x(p.at.lng)} cy={y(p.at.lat)} r={p.tone === "user" ? 9 : 10} fill={pinColor[p.tone]} stroke="#fff" strokeWidth={2.5} />
          {p.label && (
            <text x={x(p.at.lng) + 15} y={y(p.at.lat) + 6} className="fill-ink text-[18px] font-medium" style={{ paintOrder: "stroke", stroke: "#EFE9DE", strokeWidth: 5 }}>
              {p.label}
            </text>
          )}
        </g>
      ))}

      <g transform={`translate(20 ${H - 24})`}>
        <rect x={-6} y={-16} width={r(nice) + 70} height={28} rx={6} fill="#fff" fillOpacity={0.8} />
        <line x1={0} x2={r(nice)} y1={0} y2={0} stroke="#1B1D1A" strokeWidth={2} />
        <line x1={0} x2={0} y1={-5} y2={5} stroke="#1B1D1A" strokeWidth={2} />
        <line x1={r(nice)} x2={r(nice)} y1={-5} y2={5} stroke="#1B1D1A" strokeWidth={2} />
        <text x={r(nice) + 8} y={4} className="fill-ink text-[16px]">{nice >= 1000 ? `${nice / 1000} km` : `${nice} m`}</text>
      </g>
      <text x={W - 16} y={26} textAnchor="end" className="fill-ink-muted text-[12px] font-semibold">N ↑</text>
    </svg>
  );
}

export function MapLegend({ items }: { items: { tone: MapPin["tone"] | "zone" | "fence"; label: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
      {items.map((i) => (
        <li key={i.label} className="inline-flex items-center gap-1.5">
          {i.tone === "zone" ? (
            <span className="h-3 w-3 rounded-full border border-forest/60 bg-forest/10" />
          ) : i.tone === "fence" ? (
            <span className="h-3 w-3 rounded-full border border-dashed border-clay bg-clay/10" />
          ) : (
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: pinColor[i.tone] }} />
          )}
          {i.label}
        </li>
      ))}
    </ul>
  );
}
