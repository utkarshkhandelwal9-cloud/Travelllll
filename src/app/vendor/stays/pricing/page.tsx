"use client";

import { useState } from "react";
import { dateRange, rateFor } from "@/lib/stays";
import { addDays, formatPrice } from "@/lib/format";
import { updateStays, useStays } from "@/components/vendor/stays/useStays";
import { PageHeader } from "@/components/vendor/VendorShell";
import { DateGrid, WeekNav } from "@/components/vendor/stays/DateGrid";
import { BulkForm } from "@/components/vendor/stays/BulkForm";

export default function Pricing() {
  const { account, data } = useStays();
  const [start, setStart] = useState(0);
  const days = dateRange(addDays(new Date(), start), 14);

  const setRate = (roomId: string, date: string, value: number | null) =>
    updateStays(account.id, (d) => {
      const room = d.rooms.find((r) => r.id === roomId)!;
      d.rates[roomId] ??= {};
      if (value === null || value === room.basePrice) delete d.rates[roomId][date];
      else d.rates[roomId][date] = Math.max(0, Math.round(value));
    });

  return (
    <div className="space-y-6">
      <PageHeader title="Date-wise pricing" description="Nightly prices per room category. Dates without a custom price use the base price." actions={<WeekNav start={start} onChange={setStart} days={days} />} />

      <div className="flex flex-wrap gap-3 text-sm">
        {data.rooms.map((r) => (
          <span key={r.id} className="rounded-full bg-white px-3 py-1.5 ring-1 ring-ink/10">
            {r.name}: base <span className="font-semibold">{formatPrice(r.basePrice)}</span>
          </span>
        ))}
      </div>

      <DateGrid
        days={days}
        rooms={data.rooms}
        cell={(r, d) => {
          const price = rateFor(data, r.id, d);
          const custom = data.rates[r.id]?.[d] !== undefined;
          const diff = price - r.basePrice;
          return (
            <div className="space-y-1">
              <input
                key={`${r.id}-${d}-${price}`}
                type="number"
                min={0}
                step={100}
                defaultValue={price}
                onBlur={(e) => e.target.value !== "" && Number(e.target.value) !== price && setRate(r.id, d, Number(e.target.value))}
                onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                aria-label={`${r.name} price on ${d}`}
                className={`h-9 w-[4.6rem] rounded-lg border text-center text-[13px] tabular-nums outline-none focus:border-forest ${custom ? "border-forest/40 bg-forest/5 font-semibold" : "border-ink/15"}`}
              />
              {custom ? (
                <button type="button" onClick={() => setRate(r.id, d, null)} className={`block w-full text-[11px] ${diff > 0 ? "text-clay" : "text-forest"} hover:underline`} title="Reset to base price">
                  {diff > 0 ? "+" : "−"}
                  {formatPrice(Math.abs(diff))} · reset
                </button>
              ) : (
                <p className="text-[11px] text-ink-muted">base</p>
              )}
            </div>
          );
        }}
      />
      <p className="text-xs text-ink-muted">Type a price and press Enter or click away to save. Highlighted cells have a custom price.</p>

      <BulkForm
        title="Set a price for a date range"
        rooms={data.rooms}
        valueLabel="Price per night (₹)"
        submitLabel="Apply price"
        onApply={(ids, dates, value) => {
          if (value < 300) return "Prices should be at least ₹300.";
          ids.forEach((id) => dates.forEach((d) => setRate(id, d, value)));
          return null;
        }}
      />
    </div>
  );
}
