"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { updateStays, useStays } from "@/components/vendor/stays/useStays";
import { PageHeader, Panel } from "@/components/vendor/VendorShell";
import { Icon } from "@/components/ui/Icon";
import { vendorPhotoLibrary } from "@/data/seed";

const commonAmenities = ["Free Wi-Fi", "Breakfast included", "Parking", "Air conditioning", "Hot water", "Room service", "Restaurant", "Swimming pool", "Garden", "Mountain view", "River view", "Yoga deck", "Airport pickup", "Laundry", "Power backup", "Pet friendly", "Family rooms", "Workspace"];

export default function PhotosAmenities() {
  const { account, data } = useStays();
  const { photos, amenities } = data.property;
  const [picking, setPicking] = useState(false);
  const [custom, setCustom] = useState("");
  const set = (fn: (p: typeof data.property) => void) => updateStays(account.id, (d) => fn(d.property));

  const toggleAmenity = (a: string) => set((p) => void (p.amenities = p.amenities.includes(a) ? p.amenities.filter((x) => x !== a) : [...p.amenities, a]));
  const addCustom = (e: FormEvent) => {
    e.preventDefault();
    const v = custom.trim();
    if (v && !amenities.some((a) => a.toLowerCase() === v.toLowerCase())) set((p) => void p.amenities.push(v));
    setCustom("");
  };
  const all = [...new Set([...commonAmenities, ...amenities])];
  const available = vendorPhotoLibrary.filter((p) => !photos.includes(p));

  return (
    <div className="space-y-6">
      <PageHeader title="Photos & amenities" description="The first photo is your cover image on search results." />

      <Panel title={`Photos (${photos.length})`} action={<button type="button" onClick={() => setPicking((v) => !v)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest"><Icon name="plus" className="h-4 w-4" /> Add photos</button>}>
        <div className="p-5">
          {photos.length === 0 && <p className="mb-4 text-sm text-ink-muted">No photos yet. Add at least three.</p>}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((src, i) => (
              <li key={src} className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-sand">
                <Image src={src} alt="" fill sizes="(min-width:1024px) 20vw, 45vw" className="object-cover" />
                {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-xs font-semibold text-paper">Cover</span>}
                <div className="absolute inset-x-2 bottom-2 flex gap-1.5">
                  {i > 0 && (
                    <button type="button" onClick={() => set((p) => void (p.photos = [src, ...p.photos.filter((x) => x !== src)]))} className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold">
                      Make cover
                    </button>
                  )}
                  <button type="button" onClick={() => set((p) => void (p.photos = p.photos.filter((x) => x !== src)))} className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-clay" aria-label="Remove photo">
                    <Icon name="trash" className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {picking && (
            <div className="mt-6 rounded-xl border border-dashed border-ink/20 p-4">
              <p className="text-sm font-medium">Choose from the photo library</p>
              <p className="text-xs text-ink-muted">Uploads will replace this library once the platform has storage.</p>
              {available.length === 0 ? (
                <p className="mt-3 text-sm text-ink-muted">You’ve added every library photo.</p>
              ) : (
                <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                  {available.map((src) => (
                    <li key={src}>
                      <button type="button" onClick={() => set((p) => void p.photos.push(src))} className="relative block aspect-[4/3] w-full overflow-hidden rounded-lg ring-forest hover:ring-2" aria-label="Add this photo">
                        <Image src={src} alt="" fill sizes="15vw" className="object-cover" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </Panel>

      <div id="amenities" className="scroll-mt-24">
        <Panel title={`Amenities (${amenities.length})`}>
          <div className="space-y-5 p-5">
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {all.map((a) => (
                <li key={a}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-ink/10 px-3 py-2.5 text-sm hover:bg-paper">
                    <input type="checkbox" checked={amenities.includes(a)} onChange={() => toggleAmenity(a)} className="h-4 w-4 accent-forest" />
                    {a}
                  </label>
                </li>
              ))}
            </ul>
            <form onSubmit={addCustom} className="flex gap-2 sm:max-w-md">
              <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Add another amenity" className="field" aria-label="Custom amenity" />
              <button type="submit" className="shrink-0 rounded-full bg-forest px-4 text-sm font-semibold text-paper">Add</button>
            </form>
          </div>
        </Panel>
      </div>
    </div>
  );
}
