import type { Metadata } from "next";
import { NearbyExplorer } from "@/components/geo/NearbyExplorer";

export const metadata: Metadata = { title: "Nearby offers", description: "Partner offers near you or your stay, with distances, on a map or in a list." };

export default function NearbyPage() {
  return (
    <div className="container py-10 md:py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-clay">Nearby</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Perks around you</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">Cafés, restaurants, shops and activities near you or your stay that welcome Digital Passport holders.</p>
      <div className="mt-8">
        <NearbyExplorer />
      </div>
    </div>
  );
}
