"use client";

import { useRouter } from "next/navigation";
import { resetDemoData } from "@/lib/store";
import { Panel } from "@/components/vendor/VendorShell";

/** Prototype-only helper: restore the seeded demo data. */
export function ResetDemo() {
  const router = useRouter();
  return (
    <Panel title="Prototype data">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="max-w-lg text-sm text-ink-muted">This prototype keeps everything in your browser. Resetting restores the demo bookings, offers and accounts, removes any accounts you created and signs you out.</p>
        <button
          type="button"
          onClick={() => {
            if (!window.confirm("Reset all prototype data in this browser?")) return;
            resetDemoData();
            router.push("/");
          }}
          className="rounded-full border border-clay/40 px-4 py-2 text-sm font-semibold text-clay hover:bg-clay-soft"
        >
          Reset demo data
        </button>
      </div>
    </Panel>
  );
}
