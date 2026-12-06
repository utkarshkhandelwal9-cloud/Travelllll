import Link from "next/link";
import { site } from "@/lib/site";

/** Text wordmark (no logo yet). */
export function BrandMark({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <Link
      href="/"
      aria-label={`${site.name} home`}
      className={`inline-flex items-center font-display text-2xl font-semibold tracking-tight ${tone === "light" ? "text-paper" : "text-ink"}`}
    >
      {site.name}
    </Link>
  );
}
