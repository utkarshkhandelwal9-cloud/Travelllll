"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { hotelTypes } from "@/lib/queries";
import { formatPrice } from "@/lib/format";

const priceSteps = [3000, 4000, 5000, 6000, 8000];
const ratingSteps = [4.5, 4.6, 4.7];

export type FilterState = Record<string, string | undefined>;

export function HotelFilters({ current }: { current: FilterState }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const update = (key: string, value?: string) => {
    const params = new URLSearchParams();
    Object.entries({ ...current, [key]: value }).forEach(([k, v]) => v && params.set(k, v));
    startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
  };

  const hasFilters = current.type || current.maxPrice || current.minRating;

  return (
    <div className={`space-y-7 transition-opacity ${pending ? "opacity-60" : ""}`}>
      <Group title="Sort by">
        <select className="field" value={current.sort ?? "recommended"} onChange={(e) => update("sort", e.target.value === "recommended" ? undefined : e.target.value)}>
          <option value="recommended">Recommended</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Guest rating</option>
        </select>
      </Group>

      <Group title="Price per night">
        <Radio name="maxPrice" label="Any price" checked={!current.maxPrice} onChange={() => update("maxPrice")} />
        {priceSteps.map((p) => (
          <Radio key={p} name="maxPrice" label={`Up to ${formatPrice(p)}`} checked={current.maxPrice === String(p)} onChange={() => update("maxPrice", String(p))} />
        ))}
      </Group>

      <Group title="Type of stay">
        <Radio name="type" label="All types" checked={!current.type} onChange={() => update("type")} />
        {hotelTypes.map((t) => (
          <Radio key={t} name="type" label={t} checked={current.type === t} onChange={() => update("type", t)} />
        ))}
      </Group>

      <Group title="Guest rating">
        <Radio name="minRating" label="Any rating" checked={!current.minRating} onChange={() => update("minRating")} />
        {ratingSteps.map((r) => (
          <Radio key={r} name="minRating" label={`${r}+`} checked={current.minRating === String(r)} onChange={() => update("minRating", String(r))} />
        ))}
      </Group>

      {hasFilters && (
        <button
          type="button"
          className="text-sm font-semibold text-clay underline-offset-4 hover:underline"
          onClick={() => {
            const params = new URLSearchParams();
            ["destination", "checkIn", "checkOut", "guests", "sort"].forEach((k) => current[k] && params.set(k, current[k]!));
            startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
          }}
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="field-label mb-3">{title}</legend>
      <div className="space-y-2">{children}</div>
    </fieldset>
  );
}

function Radio({ name, label, checked, onChange }: { name: string; label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-[15px] text-ink-soft hover:text-ink">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="h-4 w-4 accent-forest" />
      {label}
    </label>
  );
}
