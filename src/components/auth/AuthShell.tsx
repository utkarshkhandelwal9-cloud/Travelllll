import type { ReactNode } from "react";
import { Photo } from "@/components/ui/Photo";

/** Split layout used by every login/signup page: photo panel + form. */
export function AuthShell({
  image,
  imageAlt,
  quote,
  children,
  wide = false,
}: {
  image: string;
  imageAlt: string;
  quote: { eyebrow: string; title: string; body: string };
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={`container grid gap-10 py-10 md:py-14 ${wide ? "lg:grid-cols-[0.8fr_1.2fr]" : "lg:grid-cols-2"} lg:gap-16`}>
      <aside className="relative hidden min-h-[560px] overflow-hidden rounded-2xl bg-forest lg:block">
        <Photo src={image} alt={imageAlt} sizes="50vw" priority />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(12,20,17,0.85),rgba(12,20,17,0.1)_60%)]" />
        <div className="absolute inset-x-0 bottom-0 p-8 text-paper">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-paper/75">{quote.eyebrow}</p>
          <p className="mt-2 font-display text-3xl leading-tight">{quote.title}</p>
          <p className="mt-2 max-w-md text-paper/80">{quote.body}</p>
        </div>
      </aside>
      <div className="mx-auto w-full max-w-xl lg:py-6">{children}</div>
    </div>
  );
}
