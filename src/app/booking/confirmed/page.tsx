import type { Metadata } from "next";
import { ConfirmationView } from "@/components/passport/ConfirmationView";
import { normaliseCode } from "@/lib/passport";

export const metadata: Metadata = { title: "Booking confirmed", robots: { index: false } };

export default async function ConfirmedPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code } = await searchParams;
  return (
    <div className="container py-10 md:py-14">
      <ConfirmationView code={normaliseCode(code ?? "")} />
    </div>
  );
}
