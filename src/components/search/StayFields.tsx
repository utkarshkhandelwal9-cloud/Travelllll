"use client";

import { addDays, parseDate, toISODate, todayISO } from "@/lib/format";

export interface StayValue {
  checkIn: string;
  checkOut: string;
  guests: number;
}

/** Check-in / check-out / guests inputs that keep the date range valid. */
export function StayFields({
  value,
  onChange,
  maxGuests = 6,
  layout = "row",
}: {
  value: StayValue;
  onChange: (v: StayValue) => void;
  maxGuests?: number;
  layout?: "row" | "stack";
}) {
  const minCheckOut = (() => {
    const d = parseDate(value.checkIn);
    return d ? toISODate(addDays(d, 1)) : todayISO();
  })();

  const setCheckIn = (checkIn: string) => {
    const inDate = parseDate(checkIn);
    const outDate = parseDate(value.checkOut);
    const checkOut = inDate && (!outDate || outDate <= inDate) ? toISODate(addDays(inDate, 1)) : value.checkOut;
    onChange({ ...value, checkIn, checkOut });
  };

  return (
    <div className={layout === "row" ? "grid grid-cols-2 gap-3 md:contents" : "grid grid-cols-2 gap-3"}>
      <label className="block">
        <span className="field-label">Check-in</span>
        <input type="date" className="field" required min={todayISO()} value={value.checkIn} onChange={(e) => setCheckIn(e.target.value)} />
      </label>
      <label className="block">
        <span className="field-label">Check-out</span>
        <input
          type="date"
          className="field"
          required
          min={minCheckOut}
          value={value.checkOut}
          onChange={(e) => onChange({ ...value, checkOut: e.target.value })}
        />
      </label>
      <label className={`block ${layout === "stack" ? "col-span-2" : "col-span-2 md:col-span-1"}`}>
        <span className="field-label">Guests</span>
        <select className="field appearance-none" value={value.guests} onChange={(e) => onChange({ ...value, guests: Number(e.target.value) })}>
          {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "guest" : "guests"}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
