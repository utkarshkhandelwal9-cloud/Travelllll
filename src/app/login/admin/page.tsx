import type { Metadata } from "next";
import { photo } from "@/data/photos";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell image={photo("mistyPeaks", 1400)} imageAlt="Mountains in mist" quote={{ eyebrow: "Platform", title: "Zones, rules and approvals.", body: "Only the platform team manages geofencing." }}>
      <LoginForm role="admin" next={next} />
    </AuthShell>
  );
}
