import { Icon, type IconName } from "@/components/ui/Icon";

const steps: { icon: IconName; title: string; body: string }[] = [
  { icon: "bed", title: "Book your hotel", body: "Pay the hotel’s own rate. We charge zero commission on every booking." },
  { icon: "passport", title: "Get your Digital Passport", body: "Once your booking is confirmed, you receive a unique 8-character passport code." },
  { icon: "gift", title: "Show it around town", body: "Show the code at partner cafés, restaurants, shops and activity providers to unlock their perks." },
];

export function HowItWorks({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
      {steps.map((s, i) => (
        <li key={s.title} className={`rounded-2xl p-6 ${dark ? "bg-paper/[0.06] text-paper" : "card"}`}>
          <div className="flex items-center justify-between">
            <span className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${dark ? "bg-paper/10" : "bg-forest/10 text-forest"}`}>
              <Icon name={s.icon} className="h-5 w-5" />
            </span>
            <span className={`font-display text-4xl ${dark ? "text-paper/25" : "text-ink/15"}`}>0{i + 1}</span>
          </div>
          <h3 className="mt-5 font-display text-2xl">{s.title}</h3>
          <p className={`mt-2 leading-relaxed ${dark ? "text-paper/75" : "text-ink-muted"}`}>{s.body}</p>
        </li>
      ))}
    </ol>
  );
}
