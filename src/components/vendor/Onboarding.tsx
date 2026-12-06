import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

/** Setup checklist shown on a vendor's overview until their listing is ready. */
export function Onboarding({ title, intro, steps }: { title: string; intro: string; steps: { label: string; done: boolean; href: string }[] }) {
  const done = steps.filter((s) => s.done).length;
  return (
    <section className="rounded-2xl border border-clay/30 bg-clay-soft/60 p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">{title}</h2>
          <p className="mt-1 max-w-2xl text-sm text-ink-soft">{intro}</p>
        </div>
        <p className="text-sm font-semibold">
          {done} of {steps.length} done
        </p>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/70">
        <div className="h-full rounded-full bg-forest transition-[width]" style={{ width: `${(done / steps.length) * 100}%` }} />
      </div>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2">
        {steps.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-[15px] hover:ring-1 hover:ring-ink/15">
              <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${s.done ? "bg-forest text-paper" : "border border-ink/25"}`}>
                {s.done && <Icon name="check" className="h-4 w-4" />}
              </span>
              <span className={s.done ? "text-ink-muted line-through" : ""}>{s.label}</span>
              <Icon name="arrowRight" className="ml-auto h-4 w-4 text-ink-muted" />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
