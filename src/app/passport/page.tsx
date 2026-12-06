import type { Metadata } from "next";
import Link from "next/link";
import { sampleBooking } from "@/data/sample";
import { MyPassports } from "@/components/passport/MyPassports";
import { PassportLookup } from "@/components/passport/PassportLookup";
import { HowItWorks } from "@/components/passport/HowItWorks";

export const metadata: Metadata = { title: "My Digital Passport" };

export default function PassportPage() {
  return (
    <div className="container pt-12 md:pt-16">
      <header className="max-w-3xl">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-clay">My Digital Passport</p>
        <h1 className="font-display text-4xl leading-tight md:text-6xl">One code. A town full of perks.</h1>
        <p className="mt-4 text-lg text-ink-muted">
          Each confirmed hotel booking issues a unique 8-character passport code. Show it at partner businesses near your stay to unlock their benefits.
        </p>
      </header>

      <section className="mt-12" aria-labelledby="mine">
        <h2 id="mine" className="mb-5 font-display text-3xl">
          Your passports
        </h2>
        <MyPassports />
      </section>

      <section id="find" className="mt-16 scroll-mt-24 grid gap-6 rounded-2xl bg-sand p-6 md:grid-cols-[1fr_1.2fr] md:items-center md:p-10" aria-labelledby="find-title">
        <div>
          <h2 id="find-title" className="font-display text-3xl">
            Have a code?
          </h2>
          <p className="mt-2 text-ink-soft">
            Enter it to open the passport. Want to look around first?{" "}
            <Link href={`/passport/${sampleBooking.code}`} className="font-semibold text-forest underline underline-offset-4">
              Open a sample
            </Link>
            .
          </p>
        </div>
        <PassportLookup />
      </section>

      <section className="mt-16" aria-labelledby="how">
        <h2 id="how" className="mb-6 font-display text-3xl">
          How it works
        </h2>
        <HowItWorks />
      </section>
    </div>
  );
}
