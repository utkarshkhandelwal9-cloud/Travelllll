import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="container flex flex-col items-center py-28 text-center">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-clay">Off the map</p>
      <h1 className="font-display text-4xl md:text-5xl">We couldn’t find that page</h1>
      <p className="mt-4 max-w-md text-ink-muted">It may have moved, or the link might be mistyped. Let’s get you back on the road.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Go home</ButtonLink>
        <ButtonLink href="/destinations" variant="outline">Explore destinations</ButtonLink>
      </div>
    </div>
  );
}
