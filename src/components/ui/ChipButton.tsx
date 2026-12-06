"use client";

import type { ReactNode } from "react";

export function ChipButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors ${
        active ? "border-forest bg-forest text-paper" : "border-ink/15 bg-white/50 text-ink-soft hover:border-ink/40"
      }`}
    >
      {children}
    </button>
  );
}
