import type { Booking } from "./types";
import { parseDate } from "./format";

// Unambiguous characters only (no 0/O, 1/I/L) so codes are easy to read aloud at a counter.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generatePassportCode(length = 8) {
  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  let code = "";
  for (let i = 0; i < length; i++) code += ALPHABET[values[i] % ALPHABET.length];
  // Guarantee the code is alphanumeric (contains at least one letter and one digit).
  if (!/[A-Z]/.test(code) || !/[0-9]/.test(code)) return generatePassportCode(length);
  return code;
}

export function normaliseCode(input: string) {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

export function isValidCodeFormat(code: string) {
  return /^[A-Z0-9]{8}$/.test(code);
}

export function splitCode(code: string) {
  return [code.slice(0, 4), code.slice(4, 8)];
}

export type PassportStatus = "upcoming" | "active" | "completed" | "deactivated";

/** The passport is usable at partners for the duration of the stay. */
export function passportStatus(booking: Pick<Booking, "checkIn" | "checkOut"> & { status?: string }, now = new Date()): PassportStatus {
  if (booking.status === "cancelled") return "deactivated";
  const start = parseDate(booking.checkIn);
  const end = parseDate(booking.checkOut);
  if (!start || !end) return "upcoming";
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (today < start) return "upcoming";
  if (today > end) return "completed";
  return "active";
}
