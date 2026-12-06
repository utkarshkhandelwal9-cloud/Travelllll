import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";

export function RoleChooser({ mode }: { mode: "login" | "signup" }) {
  const isLogin = mode === "login";
  const cards: { href: string; icon: IconName; title: string; body: string; cta: string }[] = [
    {
      href: isLogin ? "/login/customer" : "/signup/customer",
      icon: "user",
      title: isLogin ? "Customer login" : "Customer signup",
      body: "Book zero-commission stays and carry your Digital Passport.",
      cta: isLogin ? "Log in as a traveller" : "Create a traveller account",
    },
    {
      href: isLogin ? "/login/vendor" : "/signup/vendor",
      icon: "building",
      title: isLogin ? "Vendor login" : "Vendor signup",
      body: "Hotels & stays, cafés, restaurants, shops and activity providers.",
      cta: isLogin ? "Log in to your dashboard" : "Register your business",
    },
  ];
  return (
    <div className="container max-w-4xl py-14 md:py-20">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-clay">{isLogin ? "Log in" : "Sign up"}</p>
      <h1 className="font-display text-4xl leading-tight md:text-5xl">{isLogin ? "Who’s logging in?" : "How will you use the platform?"}</h1>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="group card flex flex-col p-7 transition-shadow hover:shadow-[0_12px_40px_-18px_rgba(0,0,0,0.35)]">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-forest text-paper">
              <Icon name={c.icon} className="h-6 w-6" />
            </span>
            <h2 className="mt-5 font-display text-3xl">{c.title}</h2>
            <p className="mt-2 text-ink-muted">{c.body}</p>
            <span className="mt-6 inline-flex items-center gap-1.5 font-semibold text-forest group-hover:text-clay">
              {c.cta} <Icon name="arrowRight" className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-8 text-[15px] text-ink-soft">
        {isLogin ? "New here? " : "Already have an account? "}
        <Link href={isLogin ? "/signup" : "/login"} className="font-semibold text-forest underline underline-offset-4">
          {isLogin ? "Sign up" : "Log in"}
        </Link>
      </p>
    </div>
  );
}
