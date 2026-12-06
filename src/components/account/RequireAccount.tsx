"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { homeFor, useSession } from "@/lib/auth";
import type { VendorTrack } from "@/lib/types";

/** Client-side guard for the prototype: sends visitors to the right login if they lack access. */
export function RequireAccount({ role, track, children }: { role: "customer" | "vendor" | "admin"; track?: VendorTrack; children: ReactNode }) {
  const { hydrated, account } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const allowed = !!account && account.role === role && (!track || (account.role === "vendor" && account.track === track));

  useEffect(() => {
    if (!hydrated || allowed) return;
    if (account && account.role === role && role === "vendor") router.replace(homeFor(account)); // other vendor track
    else router.replace(`/login/${role}?next=${encodeURIComponent(pathname)}`);
  }, [hydrated, allowed, account, role, router, pathname]);

  if (!hydrated || !allowed) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" aria-busy="true">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-forest" />
      </div>
    );
  }
  return <>{children}</>;
}
