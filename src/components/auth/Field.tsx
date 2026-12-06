"use client";

import type { InputHTMLAttributes, ReactNode } from "react";

export function Field({
  label,
  error,
  hint,
  children,
  className = "",
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="mt-1.5 block text-xs text-ink-muted">{hint}</span>}
      {error && (
        <span className="mt-1.5 block text-sm text-clay" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

export function TextInput({ invalid, className = "", ...props }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input className={`field ${invalid ? "border-clay" : ""} ${className}`} aria-invalid={invalid || undefined} {...props} />;
}

export type Errors<T extends string> = Partial<Record<T, string>>;

export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
export const phoneOk = (v: string) => v.replace(/\D/g, "").length >= 10;
export const passwordOk = (v: string) => v.length >= 8;

/** Only allow same-site relative redirects. */
export function safeNext(next?: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : undefined;
}
