"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { isValidCodeFormat, normaliseCode } from "@/lib/passport";
import { Button } from "@/components/ui/Button";

export function PassportLookup() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const code = normaliseCode(value);
    if (!isValidCodeFormat(code)) {
      setError("Passport codes are 8 letters and numbers, like K7QM4XPA.");
      return;
    }
    router.push(`/passport/${code}`);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="flex-1">
        <label htmlFor="passport-code" className="sr-only">
          Passport code
        </label>
        <input
          id="passport-code"
          className="field font-mono text-lg uppercase tracking-[0.25em] placeholder:tracking-[0.25em]"
          placeholder="XXXXXXXX"
          maxLength={9}
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => {
            setValue(normaliseCode(e.target.value));
            setError("");
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "passport-code-error" : undefined}
        />
        {error && (
          <p id="passport-code-error" className="mt-1.5 text-sm text-clay" role="alert">
            {error}
          </p>
        )}
      </div>
      <Button type="submit" size="lg">
        Open passport
      </Button>
    </form>
  );
}
