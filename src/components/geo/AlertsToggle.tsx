"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth";
import { alertBlock, setNearbyAlerts } from "@/lib/geo";

const blockText = {
  "rules-off": "Nearby alerts are paused across the platform right now.",
  quiet: "It’s quiet hours, so alerts are held until morning.",
  limit: "You’ve had today’s maximum number of alerts.",
} as const;

/** Travellers can only opt in or out of location-based alerts; everything else is set by the platform. */
export function AlertsToggle({ compact }: { compact?: boolean }) {
  const { account, state } = useSession();
  if (!state) return null;
  if (!account || account.role !== "customer")
    return (
      <p className="text-sm text-ink-muted">
        <Link href="/login/customer?next=/nearby" className="font-semibold text-forest hover:underline">Log in</Link> to get alerts when you’re near a partner offer.
      </p>
    );
  const on = !!state.prefs[account.id]?.nearbyAlerts;
  const block = alertBlock(state, account.id);
  return (
    <div className={compact ? "" : "space-y-2"}>
      <label className="flex cursor-pointer items-center justify-between gap-4">
        <span>
          <span className="block font-medium">Location-based alerts</span>
          <span className="block text-sm text-ink-muted">Get a heads-up when you’re close to a partner with a passport offer.</span>
        </span>
        <button type="button" role="switch" aria-checked={on} aria-label="Location-based alerts" onClick={() => setNearbyAlerts(account.id, !on)} className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-forest" : "bg-ink/20"}`}>
          <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition-all ${on ? "left-[1.375rem]" : "left-0.5"}`} />
        </button>
      </label>
      {on && block && block !== "off" && <p className="text-xs text-ink-muted">{blockText[block]}</p>}
      {!compact && <p className="text-xs text-ink-muted">We only use your location while the Nearby page is open. You can switch this off at any time.</p>}
    </div>
  );
}
