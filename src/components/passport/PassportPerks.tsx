import Link from "next/link";
import type { Partner } from "@/lib/types";
import { partnerCategories } from "@/data/partners";
import { Icon } from "@/components/ui/Icon";
import { categoryIcon } from "@/components/offers/OfferCard";

/** Perks list grouped by category, as shown on a passport. */
export function PassportPerks({ perks }: { perks: Partner[] }) {
  const groups = partnerCategories.map((c) => ({ category: c, items: perks.filter((p) => p.category === c) })).filter((g) => g.items.length);
  return (
    <div className="space-y-8">
      {groups.map((g) => (
        <section key={g.category}>
          <h3 className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink-muted">
            <Icon name={categoryIcon[g.category]} className="h-4 w-4" /> {g.category}
          </h3>
          <ul className="grid gap-3">
            {g.items.map((p) => (
              <li key={p.slug}>
                <Link href={`/offers/${p.slug}`} className="card group flex items-center justify-between gap-4 p-4 hover:border-ink/25 md:p-5">
                  <div>
                    <p className="font-display text-lg leading-snug text-clay">{p.benefit.headline}</p>
                    <p className="mt-0.5 text-sm">
                      <span className="font-semibold">{p.name}</span>
                      <span className="text-ink-muted"> · {p.area} · {p.hours}</span>
                    </p>
                  </div>
                  <Icon name="arrowRight" className="h-5 w-5 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
