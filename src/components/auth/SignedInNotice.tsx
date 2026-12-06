"use client";

import Link from "next/link";
import { homeFor, logOut, useSession } from "@/lib/auth";
import { buttonClass } from "@/components/ui/Button";

/** Shown on login/signup pages when someone is already signed in. */
export function SignedInNotice() {
  const { account } = useSession();
  if (!account) return null;
  return (
    <div className="mb-8 rounded-2xl border border-forest/20 bg-forest/5 p-5">
      <p className="text-[15px]">
        You’re signed in as <span className="font-semibold">{account.name}</span> ({account.role}).
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href={homeFor(account)} className={buttonClass("primary", "sm")}>
          {account.role === "customer" ? "Go to my account" : "Go to dashboard"}
        </Link>
        <button type="button" onClick={logOut} className={buttonClass("outline", "sm")}>
          Log out
        </button>
      </div>
    </div>
  );
}
