"use client";

import { useState, type FormEvent } from "react";
import { destinations } from "@/data/destinations";
import { businessTypes, type BusinessProfile, type BusinessType } from "@/lib/types";
import { updateBusiness, useBusiness } from "@/components/vendor/business/useBusiness";
import { PageHeader, Panel } from "@/components/vendor/VendorShell";
import { Field, TextInput, emailOk, phoneOk } from "@/components/auth/Field";
import { FormFooter } from "@/components/account/AccountSettings";

export default function BusinessProfilePage() {
  const { account, data } = useBusiness();
  const [p, setP] = useState<BusinessProfile>(data.profile);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = <K extends keyof BusinessProfile>(k: K, v: BusinessProfile[K]) => (setP((x) => ({ ...x, [k]: v })), setMsg(null));

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (p.name.trim().length < 2) return setMsg({ ok: false, text: "Business name is required." });
    if (!emailOk(p.contactEmail) || !phoneOk(p.contactPhone)) return setMsg({ ok: false, text: "Check the contact email and phone." });
    updateBusiness(account.id, (d) => void (d.profile = { ...d.profile, ...p }));
    setMsg({ ok: true, text: "Business profile saved." });
  };

  return (
    <form onSubmit={save} noValidate>
      <PageHeader title="Business profile" description="How travellers see your business on its partner page." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="About your business">
          <div className="space-y-4 p-5">
            <Field label="Business name"><TextInput value={p.name} onChange={(e) => set("name", e.target.value)} /></Field>
            <Field label="Business type">
              <select className="field" value={p.type} onChange={(e) => set("type", e.target.value as BusinessType)}>
                {businessTypes.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Short description"><textarea rows={5} className="field h-auto py-3" value={p.description} onChange={(e) => set("description", e.target.value)} /></Field>
            <Field label="Opening hours" hint="e.g. Daily, 8:00 AM – 9:00 PM"><TextInput value={p.hours} onChange={(e) => set("hours", e.target.value)} /></Field>
          </div>
        </Panel>
        <Panel title="Location & contact">
          <div className="space-y-4 p-5">
            <Field label="Town">
              <select className="field" value={p.destinationSlug} onChange={(e) => set("destinationSlug", e.target.value)} disabled={p.status === "live"}>
                {destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}, {d.region}</option>)}
              </select>
            </Field>
            {p.status === "live" && <p className="-mt-2 text-xs text-ink-muted">Live partners can’t change town. Passports are checked against this town.</p>}
            <Field label="Area"><TextInput value={p.area} onChange={(e) => set("area", e.target.value)} /></Field>
            <Field label="Street address"><TextInput value={p.address} onChange={(e) => set("address", e.target.value)} /></Field>
            <Field label="Contact email"><TextInput type="email" value={p.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} /></Field>
            <Field label="Contact phone"><TextInput type="tel" value={p.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} /></Field>
          </div>
        </Panel>
      </div>
      <div className="mt-6"><FormFooter msg={msg} label="Save profile" /></div>
    </form>
  );
}
