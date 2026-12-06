import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

export function SectionHeading({
  eyebrow,
  title,
  description,
  link,
  align = "left",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  link?: { href: string; label: string };
  align?: "left" | "center";
}) {
  return (
    <div className={`mb-8 flex flex-col gap-4 md:mb-10 ${align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}>
      <div className={align === "center" ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-clay">{eyebrow}</p>}
        <h2 className="font-display text-3xl leading-tight text-ink md:text-[2.6rem]">{title}</h2>
        {description && <p className="mt-3 text-base leading-relaxed text-ink-muted md:text-lg">{description}</p>}
      </div>
      {link && (
        <Link href={link.href} className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-forest hover:text-clay">
          {link.label}
          <Icon name="arrowRight" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
