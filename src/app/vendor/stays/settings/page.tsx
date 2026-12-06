"use client";

import { AccountSettings } from "@/components/account/AccountSettings";
import { PageHeader } from "@/components/vendor/VendorShell";
import { ResetDemo } from "@/components/vendor/ResetDemo";

export default function StaysSettings() {
  return (
    <div className="space-y-6">
      <PageHeader title="Account settings" description="Your personal login. Property details live under Property profile." />
      <AccountSettings nameLabel="Owner / manager name" />
      <ResetDemo />
    </div>
  );
}
