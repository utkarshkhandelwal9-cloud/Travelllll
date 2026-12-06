import type { Metadata } from "next";
import { photo } from "@/data/photos";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Customer login" };

export default async function CustomerLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell
      image={photo("goaBeach", 1400)}
      imageAlt="Beach in Goa"
      quote={{ eyebrow: "Your trips", title: "Every booking, every passport, in one place.", body: "Log in to see upcoming stays and the perks waiting at your destination." }}
    >
      <LoginForm role="customer" next={next} />
    </AuthShell>
  );
}
