"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { homeFor, useSession } from "@/lib/auth";

/** /vendor sends each vendor to their own track's dashboard. */
export default function VendorIndex() {
  const { hydrated, account } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (!hydrated) return;
    router.replace(account?.role === "vendor" ? homeFor(account) : "/login/vendor");
  }, [hydrated, account, router]);
  return null;
}
