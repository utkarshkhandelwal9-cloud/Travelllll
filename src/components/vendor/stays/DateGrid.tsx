"use client";

import type { ReactNode } from "react";
import type { RoomCategory } from "@/lib/types";
import { formatDate, parseDate, todayISO } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";

export function WeekNav({ start, onChange, days }: { start: number; onChange: (n: number) => void; days: string[] }) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" disabled={start === 0} onClick={() => onChange(Math.max(0, start - 7))} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-white disabled:opacity-40" aria-label="Previous week">
        <Icon name="arrowLeft" className="h-4 w-4" />
      </button>
      <span className="min-w-44 text-center text-sm font-medium">
        {formatDate(days[0], { day: "numeric", month: "short" })} – {formatDate(days[days.length - 1], { day: "numeric", month: "short", year: "numeric" })}
      </span>
      <button type="button" disabled={start >= 84} onClick={() => onChange(start + 7)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-white disabled:opacity-40" aria-label="Next week">
        <Icon name="arrowRight" className="h-4 w-4" />
      </button>
      {start > 0 && (
        <button type="button" onClick={() => onChange(0)} className="text-sm font-semibold text-forest">
          Today
        </button>
      )}
    </div>
  );
}

const isWeekend = (d: string) => {
  const day = parseDate(d)?.getDay();
  return day === 0 || day === 6;
};

/** Room categories × dates table used by inventory and pricing. */
export function DateGrid({ days, rooms, cell }: { days: string[]; rooms: RoomCategory[]; cell: (room: RoomCategory, date: string) => ReactNode }) {
  const today = todayISO();
  return (
    <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
      <table className="w-full min-w-[900px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 w-44 bg-white px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-ink-muted">Room</th>
            {days.map((d) => (
              <th key={d} className={`px-1 py-2 text-center text-xs font-semibold ${isWeekend(d) ? "bg-sand/50" : ""} ${d === today ? "text-clay" : "text-ink-muted"}`}>
                <span className="block uppercase tracking-wider">{formatDate(d, { weekday: "short" })}</span>
                <span className="block text-base text-ink">{formatDate(d, { day: "numeric" })}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">
          {rooms.map((r) => (
            <tr key={r.id}>
              <th scope="row" className="sticky left-0 z-10 bg-white px-4 py-3 text-left font-medium">
                {r.name}
              </th>
              {days.map((d) => (
                <td key={d} className={`px-1 py-2 text-center align-top ${isWeekend(d) ? "bg-sand/30" : ""}`}>
                  {cell(r, d)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
