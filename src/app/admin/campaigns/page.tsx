"use client";

import { useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/useAdmin";
import { PageHeader, Panel } from "@/components/vendor/VendorShell";
import { Field, TextInput } from "@/components/auth/Field";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { adminUpdate } from "@/lib/geo";
import { newId } from "@/lib/store";
import { addDays, formatDate, toISODate, todayISO } from "@/lib/format";
import { getDestination } from "@/lib/queries";
import type { Campaign } from "@/lib/types";

export default function Campaigns() {
  const { state } = useAdmin();
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const today = todayISO();
  const zonesByTown = Object.entries(
    state.platform.zones.reduce<Record<string, typeof state.platform.zones>>((m, z) => ((m[z.destinationSlug] ??= []).push(z), m), {}),
  );

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.name.trim().length < 3 || editing.message.trim().length < 5) return setMsg("Add a name and a short message.");
    if (!editing.zoneIds.length) return setMsg("Choose at least one zone.");
    if (editing.endDate < editing.startDate) return setMsg("The end date must be after the start date.");
    adminUpdate((s) => {
      const c = { ...editing, name: editing.name.trim(), message: editing.message.trim() };
      if (!c.id) s.platform.campaigns.unshift({ ...c, id: newId("cmp") });
      else s.platform.campaigns = s.platform.campaigns.map((x) => (x.id === c.id ? c : x));
    });
    setEditing(null);
    setMsg(null);
  };

  const status = (c: Campaign) => (!c.active ? "Paused" : c.endDate < today ? "Ended" : c.startDate > today ? "Scheduled" : "Live");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campaigns"
        description="Seasonal messages added to nearby alerts and shown on the Nearby page for travellers inside the chosen zones."
        actions={!editing && <Button onClick={() => setEditing({ id: "", name: "", message: "", zoneIds: [], startDate: today, endDate: toISODate(addDays(new Date(), 30)), active: true })}><Icon name="plus" className="h-4 w-4" /> New campaign</Button>}
      />
      {editing && (
        <Panel title={editing.id ? "Edit campaign" : "New campaign"}>
          <form onSubmit={save} className="grid gap-4 p-5 sm:grid-cols-2" noValidate>
            <Field label="Name"><TextInput value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Starts"><TextInput type="date" value={editing.startDate} onChange={(e) => setEditing({ ...editing, startDate: e.target.value })} /></Field>
              <Field label="Ends"><TextInput type="date" value={editing.endDate} onChange={(e) => setEditing({ ...editing, endDate: e.target.value })} /></Field>
            </div>
            <Field label="Message to travellers" className="sm:col-span-2"><TextInput value={editing.message} onChange={(e) => setEditing({ ...editing, message: e.target.value })} maxLength={140} /></Field>
            <fieldset className="sm:col-span-2">
              <legend className="field-label">Zones</legend>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {zonesByTown.map(([town, zones]) => (
                  <div key={town}>
                    <p className="text-xs font-semibold text-ink-muted">{getDestination(town)?.name}</p>
                    {zones.map((z) => (
                      <label key={z.id} className="mt-1 flex items-center gap-2 text-sm">
                        <input type="checkbox" className="h-4 w-4 accent-forest" checked={editing.zoneIds.includes(z.id)} onChange={(e) => setEditing({ ...editing, zoneIds: e.target.checked ? [...editing.zoneIds, z.id] : editing.zoneIds.filter((x) => x !== z.id) })} />
                        {z.name}
                      </label>
                    ))}
                  </div>
                ))}
              </div>
            </fieldset>
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" className="h-4 w-4 accent-forest" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Active</label>
            {msg && <p className="text-sm text-clay sm:col-span-2" role="alert">{msg}</p>}
            <div className="flex gap-3 sm:col-span-2">
              <Button type="submit">Save campaign</Button>
              <button type="button" onClick={() => (setEditing(null), setMsg(null))} className="text-sm font-semibold text-ink-soft">Cancel</button>
            </div>
          </form>
        </Panel>
      )}
      <ul className="grid gap-4 md:grid-cols-2">
        {state.platform.campaigns.map((c) => (
          <li key={c.id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-2xl">{c.name}</h2>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${status(c) === "Live" ? "bg-forest/10 text-forest" : "bg-ink/10 text-ink-muted"}`}>{status(c)}</span>
            </div>
            <p className="mt-1 text-sm text-ink-soft">“{c.message}”</p>
            <p className="mt-3 text-xs text-ink-muted">{formatDate(c.startDate, { day: "numeric", month: "short" })} – {formatDate(c.endDate, { day: "numeric", month: "short", year: "numeric" })} · {c.zoneIds.map((id) => state.platform.zones.find((z) => z.id === id)?.name).filter(Boolean).join(", ")}</p>
            <div className="mt-4 flex gap-4 border-t border-ink/10 pt-3 text-sm font-semibold">
              <button type="button" className="text-forest" onClick={() => setEditing(c)}>Edit</button>
              <button type="button" className="text-ink-soft" onClick={() => adminUpdate((s) => { const x = s.platform.campaigns.find((q) => q.id === c.id); if (x) x.active = !x.active; })}>{c.active ? "Pause" : "Resume"}</button>
              <button type="button" className="ml-auto text-clay" onClick={() => window.confirm(`Delete “${c.name}”?`) && adminUpdate((s) => void (s.platform.campaigns = s.platform.campaigns.filter((x) => x.id !== c.id)))}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
      {state.platform.campaigns.length === 0 && !editing && <p className="text-sm text-ink-muted">No campaigns yet.</p>}
    </div>
  );
}
