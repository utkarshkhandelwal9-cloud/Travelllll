"use client";

import { useState, type FormEvent } from "react";
import { destinations } from "@/data/destinations";
import { useAdmin, useBusinessVendors } from "@/components/admin/useAdmin";
import { PageHeader, Panel } from "@/components/vendor/VendorShell";
import { GeoMap, MapLegend } from "@/components/geo/GeoMap";
import { Field, TextInput } from "@/components/auth/Field";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { adminUpdate, formatDistance } from "@/lib/geo";
import { newId } from "@/lib/store";
import type { GeoZone } from "@/lib/types";
import { placeCoords } from "@/data/geo";

export default function Zones() {
  const { state } = useAdmin();
  const vendors = useBusinessVendors();
  const [town, setTown] = useState("rishikesh");
  const [editing, setEditing] = useState<GeoZone | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const zones = state.platform.zones.filter((z) => z.destinationSlug === town);
  const center = zones[0]?.center ?? Object.values(placeCoords)[0];

  const blank = (): GeoZone => ({ id: "", name: "", destinationSlug: town, center: zones[0]?.center ?? center, radiusM: 1000, maxVendorRadiusM: 500, active: true });
  const usedBy = (id: string) => vendors.filter((v) => v.data.geo?.zoneIds.includes(id)).length;

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.name.trim().length < 3) return setMsg("Give the zone a name.");
    if (editing.radiusM < 200 || editing.radiusM > 20000) return setMsg("Zone radius must be between 200 m and 20 km.");
    if (editing.maxVendorRadiusM < 50 || editing.maxVendorRadiusM > editing.radiusM) return setMsg("The vendor radius limit must be at least 50 m and no larger than the zone.");
    adminUpdate((s) => {
      const z = { ...editing, name: editing.name.trim() };
      if (!z.id) s.platform.zones.push({ ...z, id: newId("z") });
      else s.platform.zones = s.platform.zones.map((x) => (x.id === z.id ? z : x));
    });
    setEditing(null);
    setMsg(null);
  };

  const remove = (z: GeoZone) => {
    if (!window.confirm(`Delete “${z.name}”? Offers in this zone will no longer appear to nearby travellers.`)) return;
    adminUpdate((s) => {
      s.platform.zones = s.platform.zones.filter((x) => x.id !== z.id);
      Object.values(s.businesses).forEach((b) => b.geo && (b.geo.zoneIds = b.geo.zoneIds.filter((id) => id !== z.id)));
      s.platform.campaigns.forEach((c) => (c.zoneIds = c.zoneIds.filter((id) => id !== z.id)));
    });
    setEditing(null);
  };

  const shown = editing ? [...zones.filter((z) => z.id !== editing.id), editing] : zones;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Geofence zones"
        description="The areas where partner offers can be discovered and alerts can fire. Businesses choose from the active zones in their town."
        actions={!editing && <Button onClick={() => setEditing(blank())}><Icon name="plus" className="h-4 w-4" /> New zone</Button>}
      />
      <div className="flex gap-2 overflow-x-auto scrollbar-none">
        {destinations.map((d) => (
          <button key={d.slug} type="button" onClick={() => (setTown(d.slug), setEditing(null))} aria-pressed={town === d.slug} className={`h-9 shrink-0 rounded-full border px-4 text-sm font-medium ${town === d.slug ? "border-forest bg-forest text-paper" : "border-ink/15 bg-white/50 text-ink-soft"}`}>
            {d.name} <span className="opacity-60">{state.platform.zones.filter((z) => z.destinationSlug === d.slug).length}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-3">
          <GeoMap
            label="Zones map"
            zones={shown.map((z) => ({ ...z, name: z.name || "New zone", tone: editing && z === editing ? "selected" : z.active ? "default" : "muted" }))}
            pins={vendors.filter((v) => v.data.profile.destinationSlug === town && v.data.geo?.approved).map((v) => ({ id: v.id, at: v.data.geo!.approved!, label: v.data.profile.name, tone: "business" as const }))}
            onPick={editing ? (p) => setEditing({ ...editing, center: p }) : undefined}
          />
          <MapLegend items={[{ tone: "zone", label: "Zone" }, { tone: "business", label: "Approved business" }]} />
          {editing && <p className="text-sm text-ink-muted">Click the map to move the zone’s centre.</p>}
        </div>

        {editing ? (
          <Panel title={editing.id ? "Edit zone" : "New zone"}>
            <form onSubmit={save} className="grid grid-cols-2 gap-4 p-5" noValidate>
              <Field label="Name" className="col-span-2"><TextInput value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="e.g. Ram Jhula market" /></Field>
              <Field label="Centre latitude"><TextInput type="number" step="0.0001" value={editing.center.lat} onChange={(e) => setEditing({ ...editing, center: { ...editing.center, lat: Number(e.target.value) } })} /></Field>
              <Field label="Centre longitude"><TextInput type="number" step="0.0001" value={editing.center.lng} onChange={(e) => setEditing({ ...editing, center: { ...editing.center, lng: Number(e.target.value) } })} /></Field>
              <Field label="Zone radius (m)"><TextInput type="number" min={200} step={50} value={editing.radiusM} onChange={(e) => setEditing({ ...editing, radiusM: Number(e.target.value) })} /></Field>
              <Field label="Max business radius (m)" hint="Largest geofence a business here may set."><TextInput type="number" min={50} step={50} value={editing.maxVendorRadiusM} onChange={(e) => setEditing({ ...editing, maxVendorRadiusM: Number(e.target.value) })} /></Field>
              <label className="col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-forest" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Zone is active</label>
              {msg && <p className="col-span-2 text-sm text-clay" role="alert">{msg}</p>}
              <div className="col-span-2 flex flex-wrap items-center gap-3">
                <Button type="submit">Save zone</Button>
                <button type="button" onClick={() => (setEditing(null), setMsg(null))} className="text-sm font-semibold text-ink-soft">Cancel</button>
                {editing.id && <button type="button" onClick={() => remove(editing)} className="ml-auto text-sm font-semibold text-clay">Delete zone</button>}
              </div>
            </form>
          </Panel>
        ) : (
          <Panel title={`${zones.length} ${zones.length === 1 ? "zone" : "zones"}`}>
            {zones.length === 0 ? (
              <p className="p-5 text-sm text-ink-muted">No zones in this town yet.</p>
            ) : (
              <ul className="divide-y divide-ink/10">
                {zones.map((z) => (
                  <li key={z.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div>
                      <p className="font-medium">{z.name} {!z.active && <span className="ml-1 rounded-full bg-ink/10 px-2 py-0.5 text-[11px] font-semibold text-ink-muted">Inactive</span>}</p>
                      <p className="text-xs text-ink-muted">Radius {formatDistance(z.radiusM)} · businesses up to {formatDistance(z.maxVendorRadiusM)} · used by {usedBy(z.id)}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <button type="button" role="switch" aria-checked={z.active} aria-label={`${z.name} active`} onClick={() => adminUpdate((s) => { const x = s.platform.zones.find((q) => q.id === z.id); if (x) x.active = !x.active; })} className={`relative h-6 w-11 rounded-full ${z.active ? "bg-forest" : "bg-ink/20"}`}>
                        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${z.active ? "left-[1.375rem]" : "left-0.5"}`} />
                      </button>
                      <button type="button" onClick={() => setEditing(z)} className="text-sm font-semibold text-forest">Edit</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
      </div>
    </div>
  );
}
