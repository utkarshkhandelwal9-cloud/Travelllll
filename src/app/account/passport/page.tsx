"use client";

import { MyPassports } from "@/components/passport/MyPassports";
import { PassportLookup } from "@/components/passport/PassportLookup";

export default function AccountPassport() {
  return (
    <div className="space-y-12">
      <section>
        <h1 className="font-display text-3xl">My Digital Passports</h1>
        <p className="mb-6 mt-1 text-ink-muted">One passport per confirmed booking. Show the code at partners during your stay.</p>
        <MyPassports />
      </section>
      <section className="rounded-2xl bg-sand p-6 md:p-8">
        <h2 className="font-display text-2xl">Open a passport by code</h2>
        <p className="mb-4 mt-1 text-ink-soft">Booked as a guest with a different email? Enter the code from your confirmation.</p>
        <PassportLookup />
      </section>
    </div>
  );
}
