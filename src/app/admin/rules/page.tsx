"use client";

import { useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/useAdmin";
import { PageHeader, Panel } from "@/components/vendor/VendorShell";
import { Field, TextInput } from "@/components/auth/Field";
import { FormFooter } from "@/components/account/AccountSettings";
import { adminUpdate } from "@/lib/geo";
import type { GeoSettings, NotificationRules } from "@/lib/types";

export default function Rules() {
  const { state } = useAdmin();
  const [g, setG] = useState<GeoSettings>(state.platform.settings);
  const [r, setR] = useState<NotificationRules>(state.platform.rules);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (g.minRadiusM < 25 || g.maxRadiusM > 10000 || g.minRadiusM >= g.maxRadiusM) return setMsg({ ok: false, text: "Radius range must be 25 m – 10 km, with minimum below maximum." });
    if (g.defaultRadiusM < g.minRadiusM || g.defaultRadiusM > g.maxRadiusM) return setMsg({ ok: false, text: "The default radius must sit inside the permitted range." });
    if (r.maxPerDay < 0 || r.maxPerDay > 20 || r.cooldownHours < 0) return setMsg({ ok: false, text: "Check the alert limits." });
    let clamped = 0;
    adminUpdate((s) => {
      s.platform.settings = g;
      s.platform.rules = r;
      // Bring every business geofence back inside the new range.
      Object.values(s.businesses).forEach((b) => {
        if (!b.geo) return;
        const v = Math.min(g.maxRadiusM, Math.max(g.minRadiusM, b.geo.radiusM));
        if (v !== b.geo.radiusM) (b.geo.radiusM = v), clamped++;
      });
    });
    setMsg({ ok: true, text: clamped ? `Saved. ${clamped} business radius ${clamped === 1 ? "was" : "were"} adjusted to fit.` : "Saved." });
  };

  const num = (v: string) => Math.round(Number(v) || 0);
  const hour = (h: number) => `${String(h).padStart(2, "0")}:00`;

  return (
    <form onSubmit={save} noValidate className="space-y-6">
      <PageHeader title="Radius & alert rules" description="Platform-wide limits. Businesses can only choose settings inside these bounds; travellers only control whether they receive alerts." />
      <Panel title="Permitted geofence radius">
        <div className="grid gap-4 p-5 sm:grid-cols-3">
          <Field label="Minimum (m)"><TextInput type="number" value={g.minRadiusM} onChange={(e) => setG({ ...g, minRadiusM: num(e.target.value) })} /></Field>
          <Field label="Maximum (m)" hint="Zones can set a lower limit."><TextInput type="number" value={g.maxRadiusM} onChange={(e) => setG({ ...g, maxRadiusM: num(e.target.value) })} /></Field>
          <Field label="Default for new businesses (m)"><TextInput type="number" value={g.defaultRadiusM} onChange={(e) => setG({ ...g, defaultRadiusM: num(e.target.value) })} /></Field>
        </div>
      </Panel>
      <Panel title="Location-based notification rules">
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex items-center gap-2 text-sm sm:col-span-2 lg:col-span-4">
            <input type="checkbox" className="h-4 w-4 accent-forest" checked={r.enabled} onChange={(e) => setR({ ...r, enabled: e.target.checked })} />
            Send nearby alerts to travellers who opted in
          </label>
          <Field label="Max alerts per traveller per day"><TextInput type="number" min={0} value={r.maxPerDay} onChange={(e) => setR({ ...r, maxPerDay: num(e.target.value) })} /></Field>
          <Field label="Hours between alerts for one business"><TextInput type="number" min={0} value={r.cooldownHours} onChange={(e) => setR({ ...r, cooldownHours: num(e.target.value) })} /></Field>
          <Field label="Quiet hours start">
            <select className="field" value={r.quietStart} onChange={(e) => setR({ ...r, quietStart: num(e.target.value) })}>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{hour(h)}</option>)}</select>
          </Field>
          <Field label="Quiet hours end">
            <select className="field" value={r.quietEnd} onChange={(e) => setR({ ...r, quietEnd: num(e.target.value) })}>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{hour(h)}</option>)}</select>
          </Field>
          <p className="text-xs text-ink-muted sm:col-span-2 lg:col-span-4">Alerts only go to travellers who switched them on, and only while they’re inside a zone and within a business’s radius.</p>
        </div>
      </Panel>
      <FormFooter msg={msg} label="Save rules" />
    </form>
  );
}
