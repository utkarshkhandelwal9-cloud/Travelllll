import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PassportByCode } from "@/components/passport/PassportByCode";
import { normaliseCode } from "@/lib/passport";

export const metadata: Metadata = { title: "Digital Passport", robots: { index: false } };

export default async function PassportCodePage({ params }: { params: Promise<{ code: string }> }) {
  const code = normaliseCode((await params).code);
  return (
    <div className="container py-8 md:py-12">
      <div className="mb-8">
        <Breadcrumbs items={[{ href: "/passport", label: "My Passport" }, { label: code }]} />
      </div>
      <PassportByCode code={code} />
    </div>
  );
}
