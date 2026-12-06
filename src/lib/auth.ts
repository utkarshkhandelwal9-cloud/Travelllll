"use client";

import type { Account, CustomerAccount, VendorAccount } from "./types";
import { getState, update, useAppState } from "./store";
import { currentAccount } from "./auth-core";

export async function hashPassword(id: string, password: string) {
  const bytes = new TextEncoder().encode(`${id}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export { currentAccount };

export function useSession() {
  const s = useAppState();
  return { hydrated: s !== null, account: s ? currentAccount(s) : undefined, state: s };
}

export function emailTaken(email: string) {
  return getState().accounts.some((a) => a.email.toLowerCase() === email.trim().toLowerCase());
}

export type LoginResult = { ok: true; account: Account } | { ok: false; error: string };

export async function logIn(email: string, password: string, role: Account["role"]): Promise<LoginResult> {
  const account = getState().accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
  if (!account || account.passwordHash !== (await hashPassword(account.id, password))) {
    return { ok: false, error: "That email and password don’t match an account." };
  }
  if (account.role !== role) {
    const where = { vendor: "a vendor account. Please use Vendor login", customer: "a customer account. Please use Customer login", admin: "an admin account. Please use Admin login" }[account.role];
    return { ok: false, error: `This is ${where}.` };
  }
  update((s) => {
    s.sessionId = account.id;
  });
  return { ok: true, account };
}

export function logInAs(id: string) {
  update((s) => {
    s.sessionId = id;
  });
}

export function logOut() {
  update((s) => {
    s.sessionId = null;
  });
}

export async function changePassword(id: string, current: string, next: string): Promise<string | null> {
  const account = getState().accounts.find((a) => a.id === id);
  if (!account || account.passwordHash !== (await hashPassword(id, current))) return "Your current password is incorrect.";
  const hash = await hashPassword(id, next);
  update((s) => {
    const a = s.accounts.find((x) => x.id === id);
    if (a) a.passwordHash = hash;
  });
  return null;
}

export function updateAccount(id: string, patch: Partial<Pick<Account, "name" | "phone" | "email">>) {
  update((s) => {
    const a = s.accounts.find((x) => x.id === id);
    if (a) Object.assign(a, patch);
  });
}

export function homeFor(account: Account) {
  if (account.role === "customer") return "/account";
  if (account.role === "admin") return "/admin";
  return (account as VendorAccount).track === "stays" ? "/vendor/stays" : "/vendor/business";
}

export type { CustomerAccount, VendorAccount };
