"use client";

import { AccountSettings } from "@/components/account/AccountSettings";
import { PageHeader } from "@/components/vendor/VendorShell";
import { ResetDemo } from "@/components/vendor/ResetDemo";

export default function BusinessSettings() {
  return (
    <div className="space-y-6">
      <PageHeader title="Account settings" description="Your personal login. Business details live under Business profile." />
      <AccountSettings nameLabel="Owner / manager name" />
      <ResetDemo />
    </div>
  );
}
