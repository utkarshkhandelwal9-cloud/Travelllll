"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "@/lib/auth";
import { isCustomersBooking } from "@/lib/bookings";
import { activeCampaigns, activeZones, deliverAlerts, distanceM, formatDistance, nearbyOffers, recordViews, zonesContaining, type NearbyItem } from "@/lib/geo";
import { placeCoords } from "@/data/geo";
import { getDestination, getHotel } from "@/lib/queries";
import { splitCode } from "@/lib/passport";
import { formatDate, todayISO } from "@/lib/format";
import type { LatLng } from "@/lib/types";
import { GeoMap, MapLegend } from "./GeoMap";
import { AlertsToggle } from "./AlertsToggle";
import { Icon } from "@/components/ui/Icon";
import { ChipButton } from "@/components/ui/ChipButton";

type Mode = "stay" | "gps" | "area";

export function NearbyExplorer() {
  const { hydrated, account, state } = useSession();
  const customer = account?.role === "customer" ? account : null;
  const today = todayISO();

  // The traveller's current or next stay anchors "near my stay" and their passport.
  const stay = useMemo(() => {
    if (!state || !customer) return undefined;
    return state.bookings
      .filter((b) => isCustomersBooking(b, customer.id, customer.email) && b.status !== "cancelled" && b.status !== "checked-out" && b.checkOut >= today)
      .sort((a, b) => a.checkIn.localeCompare(b.checkIn))[0];
  }, [state, customer, today]);
  const stayPoint = stay ? placeCoords[stay.hotelSlug] : undefined;

  const [mode, setMode] = useState<Mode | null>(null);
  const [areaId, setAreaId] = useState("z_tapovan");
  const [gps, setGps] = useState<LatLng | null>(null);
  const [gpsMsg, setGpsMsg] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "map">("list");
  const [focus, setFocus] = useState<string | null>(null);

  const effectiveMode: Mode = mode ?? (stayPoint ? "stay" : "area");
  const zones = state ? activeZones(state) : [];
  const area = zones.find((z) => z.id === areaId) ?? zones[0];

  let point: LatLng | undefined;
  if (effectiveMode === "stay") point = stayPoint;
  else if (effectiveMode === "gps") point = gps ?? undefined;
  else point = area?.center;

  // Which town are we in? The nearest active zone decides.
  const nearestZone = point && zones.length ? zones.reduce((a, b) => (distanceM(a.center, point!) < distanceM(b.center, point!) ? a : b)) : undefined;
  const farAway = !!point && !!nearestZone && distanceM(nearestZone.center, point) > 30000;
  const town = nearestZone && !farAway ? nearestZone.destinationSlug : undefined;
  const items: NearbyItem[] = state && point && town ? nearbyOffers(state, point, town) : [];
  const here = items.filter((i) => i.eligibleHere);
  const elsewhere = items.filter((i) => !i.eligibleHere);
  const myZones = state && point ? zonesContaining(state, point) : [];
  const campaigns = state ? activeCampaigns(state, myZones.map((z) => z.id)) : [];
  const passport = stay && town && getHotel(stay.hotelSlug)?.destinationSlug === town ? stay : undefined;
  const alerts = (customer && state?.alerts[customer.id]) || [];

  // Count impressions and send alerts once per location.
  const done = useRef(new Set<string>());
  const pointKey = point ? `${point.lat.toFixed(4)},${point.lng.toFixed(4)}` : "";
  useEffect(() => {
    if (!pointKey || !point || !items.length || done.current.has(pointKey)) return;
    done.current.add(pointKey);
    recordViews(items, point);
    if (customer) deliverAlerts(customer.id, items);
  }, [pointKey, items.length, customer?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const locate = () => {
    setMode("gps");
    setGpsMsg(null);
    if (!navigator.geolocation) return setGpsMsg("This browser can’t share its location.");
    navigator.geolocation.getCurrentPosition(
      (p) => setGps({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setGpsMsg("We couldn’t get your location. Check your browser permission, or pick an area."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  if (!hydrated || !state) return <div className="h-96 animate-pulse rounded-2xl bg-sand/60" aria-busy="true" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-ink/10 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Where are you?">
          {stayPoint && (
            <ChipButton active={effectiveMode === "stay"} onClick={() => setMode("stay")}>
              <Icon name="bed" className="h-4 w-4" /> Near my stay
            </ChipButton>
          )}
          <ChipButton active={effectiveMode === "gps"} onClick={locate}>
            <Icon name="pin" className="h-4 w-4" /> Use my location
          </ChipButton>
          <ChipButton active={effectiveMode === "area"} onClick={() => setMode("area")}>
            <Icon name="compass" className="h-4 w-4" /> Pick an area
          </ChipButton>
        </div>
        {effectiveMode === "area" && (
          <select className="field md:w-72" value={area?.id} onChange={(e) => setAreaId(e.target.value)} aria-label="Area">
            {[...new Set(zones.map((z) => z.destinationSlug))].map((d) => (
              <optgroup key={d} label={getDestination(d)?.name}>
                {zones.filter((z) => z.destinationSlug === d).map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
              </optgroup>
            ))}
          </select>
        )}
        {effectiveMode === "stay" && stay && <p className="text-sm text-ink-muted">Around {getHotel(stay.hotelSlug)?.name}</p>}
      </div>

      {gpsMsg && effectiveMode === "gps" && <p className="rounded-xl bg-clay-soft p-4 text-sm" role="alert">{gpsMsg}</p>}
      {effectiveMode === "gps" && !gps && !gpsMsg && <p className="text-sm text-ink-muted">Finding you… your browser may ask for permission.</p>}
      {farAway && (
        <div className="rounded-2xl border border-dashed border-ink/20 bg-white p-6 text-sm">
          <p className="font-semibold">No partner zones near you yet</p>
          <p className="mt-1 text-ink-muted">You’re {formatDistance(distanceM(nearestZone!.center, point!))} from the nearest zone ({nearestZone!.name}). Pick an area to see what’s on offer there.</p>
        </div>
      )}

      {campaigns.map((c) => (
        <p key={c.id} className="flex items-start gap-3 rounded-2xl bg-forest p-4 text-sm text-paper">
          <Icon name="sparkle" className="mt-0.5 h-5 w-5 shrink-0" />
          <span><span className="font-semibold">{c.name}.</span> {c.message}</span>
        </p>
      ))}

      {town && (
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl">
                {myZones.length ? `In ${myZones.map((z) => z.name).join(" & ")}` : `Around ${getDestination(town)?.name}`}
              </h2>
              <div className="flex rounded-full bg-sand p-1 text-sm font-semibold" role="tablist">
                {(["list", "map"] as const).map((v) => (
                  <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`rounded-full px-4 py-1.5 capitalize ${view === v ? "bg-white shadow-sm" : "text-ink-soft"}`}>{v}</button>
                ))}
              </div>
            </div>

            {view === "map" && (
              <div className="space-y-2">
                <GeoMap
                  label="Nearby partners"
                  fit={myZones.length ? myZones : undefined}
                  zones={activeZones(state, town).map((z) => ({ ...z, tone: myZones.some((m) => m.id === z.id) ? "selected" : "default" }))}
                  pins={[
                    ...dedupe(items).map((i) => ({ id: i.key, at: i.location, label: i.partner.name, tone: i.eligibleHere ? ("business" as const) : ("dim" as const), onClick: () => (setFocus(i.key), setView("list")) })),
                    ...(point ? [{ id: "you", at: point, label: effectiveMode === "stay" ? "Your stay" : "You", tone: "user" as const }] : []),
                  ]}
                />
                <MapLegend items={[{ tone: "user", label: effectiveMode === "stay" ? "Your stay" : "You" }, { tone: "business", label: "Offer available here" }, { tone: "dim", label: "Elsewhere in town" }, { tone: "zone", label: "Partner zone" }]} />
              </div>
            )}

            {view === "list" && (
              <>
                {here.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-ink/20 bg-white p-6 text-sm text-ink-muted">
                    {myZones.length ? "No partner offers in this zone right now." : "You’re outside our partner zones here. These offers are a short trip away."}
                  </p>
                ) : (
                  <ul className="grid gap-4 sm:grid-cols-2">{here.map((i) => <OfferTile key={i.key} item={i} focused={focus === i.key} passportCode={passport?.code} />)}</ul>
                )}
                {elsewhere.length > 0 && (
                  <section>
                    <h3 className="mb-3 mt-4 text-sm font-semibold uppercase tracking-wider text-ink-muted">Elsewhere in {getDestination(town)?.name}</h3>
                    <ul className="grid gap-4 sm:grid-cols-2">{elsewhere.map((i) => <OfferTile key={i.key} item={i} focused={focus === i.key} passportCode={passport?.code} />)}</ul>
                  </section>
                )}
              </>
            )}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:h-fit">
            <div className="card p-5">
              {passport ? (
                <>
                  <p className="field-label">Your Digital Passport</p>
                  <p className="font-mono text-2xl tracking-[0.15em]">{splitCode(passport.code).join(" ")}</p>
                  <p className="mt-1 text-sm text-ink-muted">Valid {formatDate(passport.checkIn, { day: "numeric", month: "short" })} – {formatDate(passport.checkOut, { day: "numeric", month: "short" })}. Show it at the counter to redeem.</p>
                  <Link href={`/passport/${passport.code}`} className="mt-3 inline-flex text-sm font-semibold text-forest">Open passport →</Link>
                </>
              ) : (
                <>
                  <p className="font-medium">Redeem with a Digital Passport</p>
                  <p className="mt-1 text-sm text-ink-muted">Book a stay in {getDestination(town)?.name} and your passport unlocks these offers.</p>
                  <Link href={`/hotels?destination=${town}`} className="mt-3 inline-flex text-sm font-semibold text-forest">Find a stay →</Link>
                </>
              )}
            </div>
            <div className="card p-5">
              <AlertsToggle compact />
              {alerts.length > 0 && (
                <ul className="mt-4 space-y-3 border-t border-ink/10 pt-4">
                  {alerts.slice(0, 4).map((a) => (
                    <li key={a.id} className="text-sm">
                      <Link href={a.href} className="font-medium hover:underline">{a.title}</Link>
                      <p className="text-ink-muted">{a.body}</p>
                      <p className="text-xs text-ink-muted">{new Date(a.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function dedupe(items: NearbyItem[]) {
  const seen = new Set<string>();
  return items.filter((i) => (seen.has(i.partner.slug) ? false : (seen.add(i.partner.slug), true)));
}

function OfferTile({ item: i, focused, passportCode }: { item: NearbyItem; focused: boolean; passportCode?: string }) {
  return (
    <li className={`card overflow-hidden ${focused ? "ring-2 ring-forest" : ""}`}>
      <Link href={`/offers/${i.partner.slug}`} className="flex gap-4 p-4">
        <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sand">
          <Image src={i.partner.image} alt="" fill sizes="80px" className="object-cover" />
        </span>
        <span className="min-w-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-clay">{i.partner.category} · {formatDistance(i.distanceM)}</span>
          <span className="mt-0.5 block font-display text-lg leading-snug">{i.title}</span>
          <span className="block text-sm text-ink-muted">{i.partner.name}, {i.partner.area}</span>
        </span>
      </Link>
      <p className="border-t border-ink/10 px-4 py-2.5 text-xs text-ink-soft">
        {passportCode ? <>Show passport <span className="font-mono font-semibold">{splitCode(passportCode).join(" ")}</span> to redeem</> : "Redeem with your Digital Passport"}
      </p>
    </li>
  );
}
