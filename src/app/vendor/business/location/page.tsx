"use client";

import { useState } from "react";
import { useBusiness } from "@/components/vendor/business/useBusiness";
import { PageHeader, Panel } from "@/components/vendor/VendorShell";
import { GeoMap, MapLegend } from "@/components/geo/GeoMap";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { activeZones, distanceM, formatDistance, inZone, maxRadiusFor, vendorGeoUpdate } from "@/lib/geo";
import { getDestination } from "@/lib/queries";
import type { BusinessGeo, LatLng } from "@/lib/types";

const statusCopy = {
  unset: { title: "Set your business location", body: "Travellers can only discover you nearby once your location is set and approved.", cls: "border-ink/15 bg-white" },
  pending: { title: "Location waiting for approval", body: "Our team checks new locations, usually within a day. Your last approved location stays live meanwhile.", cls: "border-[#E3C27A] bg-[#FBF1DC]" },
  approved: { title: "Location approved", body: "Travellers inside your zones can discover your offers and get alerts.", cls: "border-forest/30 bg-forest/5" },
  rejected: { title: "Location change not approved", body: "", cls: "border-clay/40 bg-clay-soft" },
} as const;

export default function LocationGeofencing() {
  const { account, state, data } = useBusiness();
  const geo: BusinessGeo = data.geo ?? { location: null, approved: null, status: "unset", zoneIds: [], radiusM: state.platform.settings.defaultRadiusM, notifyNearby: true };
  const zones = activeZones(state, data.profile.destinationSlug);
  const [draft, setDraft] = useState<LatLng | null>(geo.location);
  const [zoneIds, setZoneIds] = useState<string[]>(geo.zoneIds.filter((id) => zones.some((z) => z.id === id)));
  const [radius, setRadius] = useState(geo.radiusM);
  const [notify, setNotify] = useState(geo.notifyNearby);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [locating, setLocating] = useState(false);

  const { minRadiusM } = state.platform.settings;
  const maxR = maxRadiusFor(state, zoneIds);
  const r = Math.min(Math.max(radius, minRadiusM), maxR);
  const moved = !!draft && (!geo.location || distanceM(draft, geo.location) > 1);
  const insideSelected = draft ? zones.filter((z) => zoneIds.includes(z.id) && inZone(z, draft)) : [];
  const copy = statusCopy[geo.status];

  const useGps = () => {
    if (!navigator.geolocation) return setMsg({ ok: false, text: "This browser can’t share its location. Click the map instead." });
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const p = { lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5) };
        setDraft(p);
        const town = getDestination(data.profile.destinationSlug);
        setMsg(zones.some((z) => distanceM(z.center, p) < 30000) ? null : { ok: false, text: `That position is far from ${town?.name}. Use this only while you’re at the business, or click the map.` });
      },
      () => (setLocating(false), setMsg({ ok: false, text: "Couldn’t get your location. Click the map to place your pin instead." })),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const save = () => {
    if (!draft) return setMsg({ ok: false, text: "Place your business on the map first." });
    if (!zoneIds.length) return setMsg({ ok: false, text: "Choose at least one zone." });
    vendorGeoUpdate(account.id, (b, s) => {
      const g = (b.geo ??= { location: null, approved: null, status: "unset", zoneIds: [], radiusM: s.platform.settings.defaultRadiusM, notifyNearby: true });
      if (moved) {
        g.location = draft;
        g.status = "pending";
        g.submittedAt = new Date().toISOString();
        g.reviewNote = undefined;
      }
      g.zoneIds = zoneIds;
      g.radiusM = Math.min(Math.max(r, s.platform.settings.minRadiusM), maxRadiusFor(s, zoneIds));
      g.notifyNearby = notify;
    });
    setMsg({ ok: true, text: moved ? "Saved. Your new location was sent for approval." : "Saved." });
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Location & geofencing" description="Where your business is, which zones your offers appear in, and how close travellers must be to get an alert." />

      <div className={`flex gap-3 rounded-2xl border p-4 ${copy.cls}`} role="status">
        <Icon name={geo.status === "approved" ? "check" : geo.status === "rejected" ? "alert" : "pin"} className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="text-sm">
          <p className="font-semibold">{copy.title}</p>
          <p className="text-ink-soft">{geo.status === "rejected" ? `Reason: ${geo.reviewNote ?? "not given"}. ${geo.approved ? "Your previous approved location is still live." : ""} Adjust the pin and save to resubmit.` : copy.body}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Business GPS location">
          <div className="space-y-3 p-5">
            <GeoMap
              label="Your location and zones"
              zones={zones.map((z) => ({ ...z, tone: zoneIds.includes(z.id) ? "selected" : "muted" }))}
              fences={draft ? [{ center: draft, radiusM: r }] : []}
              pins={[
                ...(geo.approved && draft && distanceM(geo.approved, draft) > 1 ? [{ id: "approved", at: geo.approved, label: "Approved", tone: "business" as const }] : []),
                ...(draft ? [{ id: "me", at: draft, label: data.profile.name, tone: moved || geo.status !== "approved" ? ("pending" as const) : ("business" as const) }] : []),
              ]}
              onPick={(p) => (setDraft(p), setMsg(null))}
            />
            <MapLegend items={[{ tone: "zone", label: "Zone (selected darker)" }, { tone: "fence", label: "Your alert radius" }, { tone: "pending", label: "New / pending pin" }, { tone: "business", label: "Approved" }]} />
            <p className="text-sm text-ink-muted">Click the map where your entrance is, or use your device’s GPS while you’re at the business.</p>
            <div className="flex flex-wrap items-end gap-3">
              <label className="w-36"><span className="field-label">Latitude</span><input className="field" type="number" step="0.0001" value={draft?.lat ?? ""} onChange={(e) => setDraft({ lat: Number(e.target.value), lng: draft?.lng ?? zones[0]?.center.lng ?? 0 })} /></label>
              <label className="w-36"><span className="field-label">Longitude</span><input className="field" type="number" step="0.0001" value={draft?.lng ?? ""} onChange={(e) => setDraft({ lng: Number(e.target.value), lat: draft?.lat ?? zones[0]?.center.lat ?? 0 })} /></label>
              <button type="button" onClick={useGps} disabled={locating} className="inline-flex h-12 items-center gap-2 rounded-full border border-ink/20 px-4 text-sm font-semibold hover:border-ink/50 disabled:opacity-50">
                <Icon name="pin" className="h-4 w-4" /> {locating ? "Locating…" : "Use my current location"}
              </button>
            </div>
            {moved && geo.status !== "unset" && <p className="text-sm text-[#8A5A00]">Moving your pin needs approval again before travellers see it.</p>}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Eligible zones">
            <div className="space-y-2 p-5">
              {zones.length === 0 && <p className="text-sm text-ink-muted">No active zones in your town yet. The platform team adds zones.</p>}
              {zones.map((z) => (
                <label key={z.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 p-3 hover:bg-paper">
                  <input type="checkbox" className="mt-1 h-4 w-4 accent-forest" checked={zoneIds.includes(z.id)} onChange={(e) => setZoneIds(e.target.checked ? [...zoneIds, z.id] : zoneIds.filter((x) => x !== z.id))} />
                  <span className="text-sm">
                    <span className="block font-medium">{z.name}</span>
                    <span className="text-xs text-ink-muted">{formatDistance(z.radiusM)} zone · {draft ? (inZone(z, draft) ? "your business is inside" : `${formatDistance(Math.max(0, distanceM(z.center, draft) - z.radiusM))} from your business`) : "set a location"}</span>
                  </span>
                </label>
              ))}
              {draft && zoneIds.length > 0 && insideSelected.length === 0 && <p className="text-xs text-[#8A5A00]">Your business isn’t inside any selected zone. Travellers there will still see the distance to you.</p>}
            </div>
          </Panel>

          <Panel title="Geofence settings">
            <div className="space-y-4 p-5">
              <label className="block">
                <span className="field-label">Alert radius: {formatDistance(r)}</span>
                <input type="range" min={minRadiusM} max={maxR} step={25} value={r} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-forest" />
                <span className="flex justify-between text-xs text-ink-muted"><span>{formatDistance(minRadiusM)}</span><span>max {formatDistance(maxR)} (set by the platform)</span></span>
              </label>
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" className="mt-1 h-4 w-4 accent-forest" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
                <span>Alert travellers who opted in when they’re within this radius<span className="block text-xs text-ink-muted">The platform limits how often travellers get alerts and blocks them during quiet hours.</span></span>
              </label>
            </div>
          </Panel>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {msg && <span className={`text-sm ${msg.ok ? "text-forest" : "text-clay"}`} role="status">{msg.text}</span>}
        <Button size="lg" onClick={save}>{moved ? "Save and submit for approval" : "Save settings"}</Button>
      </div>
    </div>
  );
}
