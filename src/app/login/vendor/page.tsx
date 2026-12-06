import type { Metadata } from "next";
import { photo } from "@/data/photos";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Vendor login" };

export default async function VendorLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell
      image={photo("cafeInterior", 1400)}
      imageAlt="A local café"
      quote={{ eyebrow: "For partners", title: "Hotels keep 100% of the room rate.", body: "Local businesses welcome passport holders. Log in to manage yours." }}
    >
      <LoginForm role="vendor" next={next} />
    </AuthShell>
  );
}
