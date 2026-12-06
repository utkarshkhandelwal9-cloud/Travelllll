"use client";

import { AccountSettings } from "@/components/account/AccountSettings";
import { AlertsToggle } from "@/components/geo/AlertsToggle";

export default function CustomerSettings() {
  return (
    <div>
      <h1 className="mb-6 font-display text-3xl">Profile & settings</h1>
      <AccountSettings />
      <section className="card mt-6 p-5">
        <h2 className="mb-4 font-display text-2xl">Notifications</h2>
        <AlertsToggle />
      </section>
    </div>
  );
}
