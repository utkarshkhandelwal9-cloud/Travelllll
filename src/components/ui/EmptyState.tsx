import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export function EmptyState({ icon = "compass", title, children }: { icon?: IconName; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink/20 px-6 py-14 text-center">
      <Icon name={icon} className="mb-4 h-8 w-8 text-ink-muted" />
      <h3 className="font-display text-2xl">{title}</h3>
      {children && <div className="mt-2 max-w-md text-ink-muted">{children}</div>}
    </div>
  );
}
