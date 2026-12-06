import { Icon } from "@/components/ui/Icon";

const labels = ["Your details", "Review", "Passport"];

export function Steps({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol className="flex items-center gap-2 text-sm" aria-label="Booking progress">
      {labels.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
            <span
              className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                done ? "bg-forest text-paper" : active ? "bg-clay text-white" : "bg-sand text-ink-muted"
              }`}
            >
              {done ? <Icon name="check" className="h-4 w-4" /> : i + 1}
            </span>
            <span className={`${active ? "font-semibold text-ink" : "text-ink-muted"} ${active ? "" : "hidden sm:inline"}`}>{label}</span>
            {i < labels.length - 1 && <span className="mx-1 h-px w-6 bg-ink/20 sm:w-10" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
