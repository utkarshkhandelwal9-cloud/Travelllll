"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import type { RoomCategory } from "@/lib/types";
import { addDays, parseDate, toISODate, todayISO } from "@/lib/format";
import { stayNights } from "@/lib/stays";
import { Field, TextInput } from "@/components/auth/Field";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/vendor/VendorShell";

export type DaysFilter = "all" | "weekdays" | "weekends";

/** Apply one value to a room category across a date range. */
export function BulkForm({
  title,
  rooms,
  valueLabel,
  submitLabel,
  extra,
  onApply,
}: {
  title: string;
  rooms: RoomCategory[];
  valueLabel: string;
  submitLabel: string;
  extra?: ReactNode;
  onApply: (roomIds: string[], dates: string[], value: number) => string | null;
}) {
  const [roomId, setRoomId] = useState("all");
  const [from, setFrom] = useState(todayISO());
  const [to, setTo] = useState(toISODate(addDays(new Date(), 6)));
  const [days, setDays] = useState<DaysFilter>("all");
  const [value, setValue] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!parseDate(from) || !parseDate(to) || to < from) return setMsg({ ok: false, text: "Choose a valid date range." });
    if (value === "" || Number(value) < 0) return setMsg({ ok: false, text: `Enter ${valueLabel.toLowerCase()}.` });
    const dates = stayNights(from, toISODate(addDays(parseDate(to)!, 1))).filter((d) => {
      const day = parseDate(d)!.getDay();
      const weekend = day === 0 || day === 6;
      return days === "all" || (days === "weekends" ? weekend : !weekend);
    });
    const ids = roomId === "all" ? rooms.map((r) => r.id) : [roomId];
    const err = onApply(ids, dates, Number(value));
    setMsg(err ? { ok: false, text: err } : { ok: true, text: `Updated ${dates.length} ${dates.length === 1 ? "date" : "dates"}.` });
  };

  return (
    <Panel title={title}>
      <form onSubmit={submit} className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-6 lg:items-end" noValidate>
        <Field label="Room" className="lg:col-span-2">
          <select className="field" value={roomId} onChange={(e) => setRoomId(e.target.value)}>
            <option value="all">All categories</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </Field>
        <Field label="From">
          <TextInput type="date" min={todayISO()} value={from} onChange={(e) => setFrom(e.target.value)} />
        </Field>
        <Field label="To">
          <TextInput type="date" min={from} value={to} onChange={(e) => setTo(e.target.value)} />
        </Field>
        <Field label="Days">
          <select className="field" value={days} onChange={(e) => setDays(e.target.value as DaysFilter)}>
            <option value="all">Every day</option>
            <option value="weekdays">Weekdays</option>
            <option value="weekends">Weekends</option>
          </select>
        </Field>
        <Field label={valueLabel}>
          <TextInput type="number" min={0} value={value} onChange={(e) => (setValue(e.target.value), setMsg(null))} />
        </Field>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-6">
          <Button type="submit">{submitLabel}</Button>
          {extra}
          {msg && <span className={`text-sm ${msg.ok ? "text-forest" : "text-clay"}`} role="status">{msg.text}</span>}
        </div>
      </form>
    </Panel>
  );
}
