import Link from "next/link";
import type { ReactNode } from "react";

const cls = (active: boolean) =>
  `inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors ${
    active ? "border-forest bg-forest text-paper" : "border-ink/15 bg-white/50 text-ink-soft hover:border-ink/40"
  }`;

export function ChipLink({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link href={href} scroll={false} className={cls(active)} aria-current={active ? "page" : undefined}>
      {children}
    </Link>
  );
}

export function Tag({ children, tone = "sand" }: { children: ReactNode; tone?: "sand" | "clay" | "forest" | "light" }) {
  const tones = {
    sand: "bg-sand text-ink-soft",
    clay: "bg-clay-soft text-clay",
    forest: "bg-forest/10 text-forest",
    light: "bg-paper/90 text-ink",
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}
