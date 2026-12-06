import type { Metadata } from "next";
import { photo } from "@/data/photos";
import { AuthShell } from "@/components/auth/AuthShell";
import { CustomerSignupForm } from "@/components/auth/CustomerSignupForm";

export const metadata: Metadata = { title: "Create an account" };

export default async function CustomerSignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell
      image={photo("valleyHorse", 1400)}
      imageAlt="A valley in Himachal Pradesh"
      quote={{ eyebrow: "Zero commission", title: "The journey has just started.", body: "Each confirmed booking comes with a Digital Passport for local perks." }}
    >
      <CustomerSignupForm next={next} />
    </AuthShell>
  );
}
