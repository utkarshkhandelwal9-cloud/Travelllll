import type { Metadata } from "next";
import { photo } from "@/data/photos";
import { AuthShell } from "@/components/auth/AuthShell";
import { BusinessSignupForm } from "@/components/auth/BusinessSignupForm";

export const metadata: Metadata = { title: "Become a local partner" };

export default function BusinessSignupPage() {
  return (
    <AuthShell
      wide
      image={photo("latte", 1400)}
      imageAlt="Coffee at a local café"
      quote={{ eyebrow: "Activities & Businesses", title: "Guests who are already in town.", body: "Passport holders are staying nearby right now. Give them a reason to walk in." }}
    >
      <BusinessSignupForm />
    </AuthShell>
  );
}
