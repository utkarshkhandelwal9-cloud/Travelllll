"use client";

import { useSession } from "@/lib/auth";

export function useAdmin() {
  const { account, state } = useSession();
  return { account: account!, state: state! };
}

/** Business vendors with their account and data, for admin lists. */
export function useBusinessVendors() {
  const { state } = useAdmin();
  return Object.entries(state.businesses).map(([id, data]) => ({ id, data, account: state.accounts.find((a) => a.id === id) }));
}
