"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/auth";
import { update } from "@/lib/store";
import { Icon } from "@/components/ui/Icon";

export function toggleSaved(customerId: string, hotelSlug: string) {
  update((s) => {
    const list = s.saved[customerId] ?? [];
    s.saved[customerId] = list.includes(hotelSlug) ? list.filter((x) => x !== hotelSlug) : [hotelSlug, ...list];
  });
}

/** Heart toggle for saving a property to the customer's account. */
export function SaveButton({ hotelSlug }: { hotelSlug: string }) {
  const { account, state } = useSession();
  const pathname = usePathname();
  const cls = "inline-flex h-10 items-center gap-2 rounded-full border border-ink/20 px-4 text-sm font-medium hover:border-ink/50";

  if (!account || account.role !== "customer") {
    return (
      <Link href={`/login/customer?next=${encodeURIComponent(pathname)}`} className={cls}>
        <Icon name="heart" className="h-4 w-4" /> Save
      </Link>
    );
  }
  const saved = state?.saved[account.id]?.includes(hotelSlug);
  return (
    <button type="button" onClick={() => toggleSaved(account.id, hotelSlug)} aria-pressed={saved} className={cls}>
      <Icon name="heart" className={`h-4 w-4 ${saved ? "fill-clay stroke-clay" : ""}`} /> {saved ? "Saved" : "Save"}
    </button>
  );
}
