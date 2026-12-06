"use client";

import { formatPrice } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";
import { useHotelBooking } from "./BookingContext";

export function RoomList() {
  const { rooms, roomId, setRoomId, stay } = useHotelBooking();
  return (
    <ul className="grid gap-3">
      {rooms.map((room) => {
        const selected = room.id === roomId;
        const tooSmall = room.sleeps < stay.guests;
        return (
          <li key={room.id}>
            <div
              className={`flex flex-col gap-4 rounded-2xl border p-5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                selected ? "border-forest bg-forest/[0.04] ring-1 ring-forest" : "border-ink/10 bg-white"
              }`}
            >
              <div>
                <h3 className="font-display text-xl">{room.name}</h3>
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
                  <li className="inline-flex items-center gap-1.5"><Icon name="users" className="h-4 w-4" /> Sleeps {room.sleeps}</li>
                  <li className="inline-flex items-center gap-1.5"><Icon name="bed" className="h-4 w-4" /> {room.bed}</li>
                  <li className="inline-flex items-center gap-1.5"><Icon name="ruler" className="h-4 w-4" /> {room.size}</li>
                </ul>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {room.features.map((f) => (
                    <li key={f} className="rounded-full bg-sand px-2.5 py-1 text-xs text-ink-soft">{f}</li>
                  ))}
                </ul>
                {tooSmall && <p className="mt-2 text-sm text-clay">Fits up to {room.sleeps} guests. You’ve selected {stay.guests}.</p>}
              </div>
              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <p>
                  <span className="text-xl font-semibold">{formatPrice(room.price)}</span>
                  <span className="text-sm text-ink-muted"> / night</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRoomId(room.id);
                    if (window.matchMedia("(max-width: 1023px)").matches) document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  aria-pressed={selected}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-sm font-semibold transition-colors ${
                    selected ? "bg-forest text-paper" : "border border-ink/20 hover:border-ink/50"
                  }`}
                >
                  {selected ? <><Icon name="check" className="h-4 w-4" /> Selected</> : "Select room"}
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
