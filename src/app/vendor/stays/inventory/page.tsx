"use client";

import { useState } from "react";
import { availableUnits, bookedCount, dateRange, openUnits } from "@/lib/stays";
import { addDays } from "@/lib/format";
import { updateStays, useStays } from "@/components/vendor/stays/useStays";
import { PageHeader } from "@/components/vendor/VendorShell";
import { DateGrid, WeekNav } from "@/components/vendor/stays/DateGrid";
import { BulkForm } from "@/components/vendor/stays/BulkForm";

export default function Inventory() {
  const { account, state, data } = useStays();
  const [start, setStart] = useState(0);
  const days = dateRange(addDays(new Date(), start), 14);
  const slug = data.property.hotelSlug;

  const setOpen = (roomId: string, date: string, value: number) =>
    updateStays(account.id, (d) => {
      const room = d.rooms.find((r) => r.id === roomId)!;
      const v = Math.max(0, Math.min(room.units, Math.round(value)));
      d.inventory[roomId] ??= {};
      if (v === room.units) delete d.inventory[roomId][date];
      else d.inventory[roomId][date] = v;
    });

  return (
    <div className="space-y-6">
      <PageHeader title="Room inventory" description="How many rooms of each category are open for sale each night. Close dates for maintenance or private use." actions={<WeekNav start={start} onChange={setStart} days={days} />} />

      <DateGrid
        days={days}
        rooms={data.rooms}
        cell={(r, d) => {
          const open = openUnits(data, r.id, d);
          const booked = bookedCount(state.bookings, slug, r.id, d);
          const left = availableUnits(state, data, r.id, d);
          const overridden = data.inventory[r.id]?.[d] !== undefined;
          return (
            <div className="space-y-1">
              <input
                type="number"
                min={0}
                max={r.units}
                value={open}
                onChange={(e) => setOpen(r.id, d, Number(e.target.value))}
                aria-label={`${r.name} rooms open on ${d}`}
                className={`h-9 w-14 rounded-lg border text-center tabular-nums outline-none focus:border-forest ${open === 0 ? "border-clay bg-clay-soft text-clay" : overridden ? "border-forest/40 bg-forest/5" : "border-ink/15"}`}
              />
              <p className={`text-[11px] ${left === 0 ? "font-semibold text-clay" : "text-ink-muted"}`}>
                {booked} sold · {left} left
              </p>
            </div>
          );
        }}
      />
      <p className="text-xs text-ink-muted">Each box is the number of rooms open that night, up to the number you have. A red box means the date is closed or sold out.</p>

      <BulkForm
        title="Update a date range"
        rooms={data.rooms}
        valueLabel="Rooms open"
        submitLabel="Apply"
        onApply={(ids, dates, value) => {
          ids.forEach((id) => dates.forEach((d) => setOpen(id, d, value)));
          return null;
        }}
        extra={<span className="text-xs text-ink-muted">Set 0 to close dates. Values above your room count are capped.</span>}
      />
    </div>
  );
}
