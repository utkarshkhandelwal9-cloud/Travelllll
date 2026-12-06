import type { AppState } from "@/data/seed";
import { placeCoords } from "@/data/geo";
import { partners } from "@/data/partners";
import type { BusinessVendorData, GeoZone, LatLng, NearbyAlert, Partner } from "./types";
import { offerAvailability } from "./verify";
import { todayISO } from "./format";
import { currentAccount } from "./auth-core";
import { update } from "./store";

// ── Geometry ────────────────────────────────────────────────────

export function distanceM(a: LatLng, b: LatLng) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(m: number) {
  if (m < 1000) return `${Math.max(10, Math.round(m / 10) * 10)} m`;
  return `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;
}

export const inZone = (z: GeoZone, p: LatLng) => distanceM(z.center, p) <= z.radiusM;

export function activeZones(s: AppState, destinationSlug?: string) {
  return s.platform.zones.filter((z) => z.active && (!destinationSlug || z.destinationSlug === destinationSlug));
}

export function zonesContaining(s: AppState, p: LatLng) {
  return activeZones(s).filter((z) => inZone(z, p));
}

/** Largest radius a business may set, given the platform range and its zones. */
export function maxRadiusFor(s: AppState, zoneIds: string[]) {
  const zoneMax = s.platform.zones.filter((z) => zoneIds.includes(z.id)).map((z) => z.maxVendorRadiusM);
  return Math.min(s.platform.settings.maxRadiusM, ...(zoneMax.length ? zoneMax : [s.platform.settings.maxRadiusM]));
}

// ── Eligibility ─────────────────────────────────────────────────

export const eligibilityKey = (vendorId: string, offerId: string) => `${vendorId}:${offerId}`;

export function isOfferEligible(s: AppState, vendorId: string, offerId: string) {
  return s.platform.offerEligibility[eligibilityKey(vendorId, offerId)] !== false;
}

function managedBy(s: AppState, partnerSlug: string): [string, BusinessVendorData] | undefined {
  return Object.entries(s.businesses).find(([, b]) => b.profile.partnerSlug === partnerSlug);
}

export interface NearbyItem {
  key: string;
  partner: Partner;
  vendorId?: string;
  offerId?: string;
  title: string;
  detail: string;
  location: LatLng;
  distanceM: number;
  /** Zones this offer is shown in. */
  zones: GeoZone[];
  /** The traveller is inside one of the offer's zones. */
  eligibleHere: boolean;
  /** Geofence radius around the business used for alerts. */
  radiusM: number;
  alertsOn: boolean;
}

/** Everything a traveller at `point` can discover in a town: geofenced offers first. */
export function nearbyOffers(s: AppState, point: LatLng, destinationSlug: string, today = todayISO()): NearbyItem[] {
  const items: NearbyItem[] = [];
  for (const partner of partners.filter((p) => p.destinationSlug === destinationSlug)) {
    const managed = managedBy(s, partner.slug);
    if (managed) {
      const [vendorId, b] = managed;
      const geo = b.geo;
      if (!geo?.approved) continue; // location not approved yet: not shown in nearby discovery
      for (const o of b.offers) {
        if (!offerAvailability(b, o, undefined, today).ok || !isOfferEligible(s, vendorId, o.id)) continue;
        const ids = o.zoneIds?.length ? o.zoneIds : geo.zoneIds;
        const zones = activeZones(s).filter((z) => ids.includes(z.id));
        if (!zones.length) continue;
        items.push({
          key: `${vendorId}-${o.id}`,
          partner,
          vendorId,
          offerId: o.id,
          title: o.title,
          detail: o.description,
          location: geo.approved,
          distanceM: distanceM(point, geo.approved),
          zones,
          eligibleHere: zones.some((z) => inZone(z, point)),
          radiusM: geo.radiusM,
          alertsOn: geo.notifyNearby,
        });
      }
    } else {
      const location = placeCoords[partner.slug];
      if (!location) continue;
      const zones = zonesContaining(s, location);
      if (!zones.length) continue;
      items.push({
        key: partner.slug,
        partner,
        title: partner.benefit.headline,
        detail: partner.benefit.detail,
        location,
        distanceM: distanceM(point, location),
        zones,
        eligibleHere: zones.some((z) => inZone(z, point)),
        radiusM: s.platform.settings.defaultRadiusM,
        alertsOn: true,
      });
    }
  }
  return items.sort((a, b) => Number(b.eligibleHere) - Number(a.eligibleHere) || a.distanceM - b.distanceM);
}

export function activeCampaigns(s: AppState, zoneIds: string[], today = todayISO()) {
  return s.platform.campaigns.filter((c) => c.active && c.startDate <= today && c.endDate >= today && c.zoneIds.some((z) => zoneIds.includes(z)));
}

// ── Alerts (simulated push notifications) ───────────────────────

export type AlertBlock = null | "off" | "rules-off" | "quiet" | "limit";

export function alertBlock(s: AppState, customerId: string, now = new Date()): AlertBlock {
  if (!s.prefs[customerId]?.nearbyAlerts) return "off";
  const r = s.platform.rules;
  if (!r.enabled) return "rules-off";
  const h = now.getHours();
  const quiet = r.quietStart > r.quietEnd ? h >= r.quietStart || h < r.quietEnd : h >= r.quietStart && h < r.quietEnd;
  if (quiet) return "quiet";
  const today = now.toISOString().slice(0, 10);
  if ((s.alerts[customerId] ?? []).filter((a) => a.at.slice(0, 10) === today).length >= r.maxPerDay) return "limit";
  return null;
}

/** Sends alerts for businesses whose geofence the traveller is inside, following the admin's rules. */
export function deliverAlerts(customerId: string, items: NearbyItem[], now = new Date()) {
  update((s) => {
    const list = (s.alerts[customerId] ??= []);
    const r = s.platform.rules;
    const seen = new Set<string>();
    for (const item of items) {
      if (alertBlock(s, customerId, now)) break;
      const bizKey = item.vendorId ?? item.partner.slug;
      if (seen.has(bizKey) || !item.alertsOn || !item.eligibleHere || item.distanceM > item.radiusM) continue;
      seen.add(bizKey);
      const recent = list.find((a) => a.key === bizKey && now.getTime() - new Date(a.at).getTime() < r.cooldownHours * 3600_000);
      if (recent) continue;
      const campaign = activeCampaigns(s, item.zones.map((z) => z.id))[0];
      const alert: NearbyAlert = {
        id: `al_${now.getTime()}_${list.length}`,
        at: now.toISOString(),
        key: bizKey,
        title: `${item.partner.name} is ${formatDistance(item.distanceM)} away`,
        body: `${item.title}. Show your Digital Passport.${campaign ? ` ${campaign.message}` : ""}`,
        href: `/offers/${item.partner.slug}`,
      };
      list.unshift(alert);
      if (item.vendorId && item.offerId) {
        const b = s.businesses[item.vendorId];
        const zoneId = item.zones.find((z) => inZone(z, item.location))?.id ?? item.zones[0].id;
        const stat = (((b.geoStats ??= {})[item.offerId] ??= {})[zoneId] ??= { views: 0, notifications: 0 });
        stat.notifications += 1;
      }
    }
  });
}

/** Counts nearby impressions of vendor offers (location analytics). */
export function recordViews(items: NearbyItem[], point: LatLng) {
  const managed = items.filter((i) => i.vendorId && i.offerId && i.eligibleHere);
  if (!managed.length) return;
  update((s) => {
    for (const i of managed) {
      const zone = i.zones.find((z) => inZone(z, point)) ?? i.zones[0];
      const b = s.businesses[i.vendorId!];
      const stat = (((b.geoStats ??= {})[i.offerId!] ??= {})[zone.id] ??= { views: 0, notifications: 0 });
      stat.views += 1;
    }
  });
}

// ── Role-checked writes ─────────────────────────────────────────

/** Only the platform admin may change zones, radius rules, approvals, eligibility and campaigns. */
export function adminUpdate(mutate: (p: AppState) => void) {
  update((s) => {
    if (currentAccount(s)?.role !== "admin") throw new Error("Only the platform admin can change this.");
    mutate(s);
  });
}

/** A business vendor may only change its own location settings. */
export function vendorGeoUpdate(vendorId: string, mutate: (b: BusinessVendorData, s: AppState) => void) {
  update((s) => {
    const me = currentAccount(s);
    if (!me || me.id !== vendorId || me.role !== "vendor" || me.track !== "business") throw new Error("You can only manage your own business location.");
    mutate(s.businesses[vendorId], s);
  });
}

/** Travellers can only switch their own alerts on or off. */
export function setNearbyAlerts(customerId: string, on: boolean) {
  update((s) => {
    const me = currentAccount(s);
    if (!me || me.id !== customerId || me.role !== "customer") throw new Error("Not allowed.");
    s.prefs[customerId] = { ...s.prefs[customerId], nearbyAlerts: on };
  });
}
