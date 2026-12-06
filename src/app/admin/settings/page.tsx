"use client";

import { AccountSettings } from "@/components/account/AccountSettings";
import { PageHeader } from "@/components/vendor/VendorShell";
import { ResetDemo } from "@/components/vendor/ResetDemo";

export default function AdminSettings() {
  return (
    <div className="space-y-6">
      <PageHeader title="Account settings" />
      <AccountSettings />
      <ResetDemo />
    </div>
  );
}
