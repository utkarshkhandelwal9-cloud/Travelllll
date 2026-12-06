import type { Metadata } from "next";
import { photo } from "@/data/photos";
import { AuthShell } from "@/components/auth/AuthShell";
import { StaysSignupForm } from "@/components/auth/StaysSignupForm";

export const metadata: Metadata = { title: "Register your property" };

export default function StaysSignupPage() {
  return (
    <AuthShell
      wide
      image={photo("roomWood", 1400)}
      imageAlt="A hotel room"
      quote={{ eyebrow: "Hotels & Stays", title: "Keep the full room rate.", body: "We charge zero commission. Guests also get a Digital Passport that sends them out into your town." }}
    >
      <StaysSignupForm />
    </AuthShell>
  );
}
