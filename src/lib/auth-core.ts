import type { AppState } from "@/data/seed";
import type { Account } from "./types";

/** The signed-in account, if any (no React, safe to use inside store updates). */
export function currentAccount(s: AppState): Account | undefined {
  return s.accounts.find((a) => a.id === s.sessionId);
}
