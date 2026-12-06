"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Vendor dashboards have their own shell, so the customer-site chrome is hidden there. */
export function HideOnVendor({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return pathname.startsWith("/vendor") || pathname.startsWith("/admin") ? null : <>{children}</>;
}
