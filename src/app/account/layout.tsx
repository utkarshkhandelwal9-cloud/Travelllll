import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RequireAccount } from "@/components/account/RequireAccount";
import { AccountShell } from "@/components/account/AccountShell";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAccount role="customer">
      <AccountShell>{children}</AccountShell>
    </RequireAccount>
  );
}
