"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

export function CopyCode({ code, tone = "light" }: { code: string; tone?: "light" | "dark" }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors ${
        tone === "light" ? "bg-paper/10 text-paper hover:bg-paper/20" : "bg-ink/5 text-ink hover:bg-ink/10"
      }`}
      aria-live="polite"
    >
      <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />
      {copied ? "Copied" : "Copy code"}
    </button>
  );
}
