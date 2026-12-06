"use client";

import Link from "next/link";
import { homeFor, useSession } from "@/lib/auth";
import { Icon } from "@/components/ui/Icon";

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

/** Header entry: "Log in" when signed out, the account/dashboard when signed in. */
export function AccountLink({ variant = "desktop" }: { variant?: "desktop" | "mobile" }) {
  const { hydrated, account } = useSession();

  if (variant === "mobile") {
    if (!hydrated || !account) {
      return (
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-full border border-ink/20 font-medium">Log in</Link>
          <Link href="/signup" className="inline-flex h-12 items-center justify-center rounded-full border border-ink/20 font-medium">Sign up</Link>
        </div>
      );
    }
    return (
      <Link href={homeFor(account)} className="mt-6 flex items-center gap-3 rounded-2xl border border-ink/15 p-4">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-forest text-sm font-semibold text-paper">{initials(account.name)}</span>
        <span>
          <span className="block font-semibold">{account.name}</span>
          <span className="text-sm text-ink-muted">{account.role === "customer" ? "My account" : account.role === "admin" ? "Admin console" : "Vendor dashboard"}</span>
        </span>
      </Link>
    );
  }

  if (!hydrated || !account) {
    return (
      <Link href="/login" className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[15px] text-ink-soft hover:text-ink">
        <Icon name="user" className="h-4 w-4" /> Log in
      </Link>
    );
  }
  return (
    <Link href={homeFor(account)} className="inline-flex h-9 items-center gap-2 rounded-full border border-ink/15 pl-1 pr-3 text-sm font-medium hover:border-ink/40">
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-forest text-xs font-semibold text-paper">{initials(account.name)}</span>
      {account.role === "customer" ? "My account" : account.role === "admin" ? "Admin" : "Dashboard"}
    </Link>
  );
}
