"use client";

import { useState } from "react";
import { useStays } from "@/components/vendor/stays/useStays";
import { PageHeader } from "@/components/vendor/VendorShell";
import { Icon } from "@/components/ui/Icon";
import { formatDate, formatPrice, plural } from "@/lib/format";
import type { StoredBooking } from "@/lib/types";

interface Guest {
  email: string;
  name: string;
  phone: string;
  stays: StoredBooking[];
}

export default function Guests() {
  const { bookings } = useStays();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const byEmail = new Map<string, Guest>();
  for (const b of bookings) {
    const key = b.guest.email.toLowerCase();
    const g = byEmail.get(key) ?? { email: b.guest.email, name: b.guest.fullName, phone: b.guest.phone, stays: [] };
    g.stays.push(b);
    byEmail.set(key, g);
  }
  const term = q.trim().toLowerCase();
  const guests = [...byEmail.values()]
    .map((g) => ({ ...g, stays: g.stays.sort((a, b) => b.checkIn.localeCompare(a.checkIn)) }))
    .filter((g) => !term || g.name.toLowerCase().includes(term) || g.email.toLowerCase().includes(term) || g.phone.includes(term))
    .sort((a, b) => b.stays[0].checkIn.localeCompare(a.stays[0].checkIn));

  return (
    <div className="space-y-6">
      <PageHeader title="Guest details" description="Everyone who has booked with you, with their contact details, stays and requests." />
      <label className="relative block sm:w-80">
        <span className="sr-only">Search guests</span>
        <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email or phone" className="field pl-9" />
      </label>

      <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
        {guests.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-muted">No guests yet.</p>
        ) : (
          <ul className="divide-y divide-ink/10">
            {guests.map((g) => {
              const paid = g.stays.filter((s) => s.status !== "cancelled");
              const spend = paid.reduce((n, s) => n + s.total, 0);
              const requests = g.stays.map((s) => s.guest.requests).filter(Boolean);
              const expanded = open === g.email;
              return (
                <li key={g.email}>
                  <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : g.email)} className="grid w-full grid-cols-[1fr_auto] items-center gap-4 px-5 py-4 text-left hover:bg-paper/60 md:grid-cols-[1.3fr_1.3fr_auto_auto_auto]">
                    <span className="font-medium">{g.name}</span>
                    <span className="hidden text-sm text-ink-soft md:block">{g.email}<br />{g.phone}</span>
                    <span className="text-sm">{plural(paid.length, "stay")}</span>
                    <span className="hidden text-sm tabular-nums md:block">{formatPrice(spend)}</span>
                    <span className="hidden text-sm text-ink-muted md:block">Last {formatDate(g.stays[0].checkIn, { day: "numeric", month: "short" })}</span>
                  </button>
                  {expanded && (
                    <div className="space-y-4 border-t border-ink/10 bg-paper/50 px-5 py-5 text-sm">
                      <p className="md:hidden">{g.email} · {g.phone}</p>
                      {requests.length > 0 && (
                        <div>
                          <p className="text-xs uppercase tracking-wider text-ink-muted">Requests</p>
                          <ul className="mt-1 list-disc pl-5">{requests.map((r, i) => <li key={i}>{r}</li>)}</ul>
                        </div>
                      )}
                      <table className="w-full text-left">
                        <thead className="text-xs uppercase tracking-wider text-ink-muted"><tr><th className="py-1">Booking</th><th>Dates</th><th>Status</th><th className="text-right">Total</th></tr></thead>
                        <tbody>
                          {g.stays.map((s) => (
                            <tr key={s.code} className="border-t border-ink/10">
                              <td className="py-2 font-mono">{s.code}</td>
                              <td>{formatDate(s.checkIn, { day: "numeric", month: "short" })} – {formatDate(s.checkOut, { day: "numeric", month: "short", year: "numeric" })}</td>
                              <td className="capitalize">{s.status.replace("-", " ")}</td>
                              <td className="text-right tabular-nums">{formatPrice(s.total)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
