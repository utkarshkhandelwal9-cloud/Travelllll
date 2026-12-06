"use client";

import { useState, type FormEvent } from "react";
import type { RoomCategory } from "@/lib/types";
import { newId } from "@/lib/store";
import { formatPrice, todayISO } from "@/lib/format";
import { updateStays, useStays } from "@/components/vendor/stays/useStays";
import { PageHeader, Panel } from "@/components/vendor/VendorShell";
import { Field, TextInput } from "@/components/auth/Field";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const blank = (): RoomCategory => ({ id: newId("room"), name: "", sleeps: 2, bed: "Double bed", size: "", basePrice: 0, units: 1, features: [] });

export default function RoomCategories() {
  const { account, data, bookings } = useStays();
  const [editing, setEditing] = useState<RoomCategory | null>(null);
  const [isNew, setIsNew] = useState(false);

  const remove = (room: RoomCategory) => {
    const future = bookings.some((b) => b.roomId === room.id && b.status !== "cancelled" && b.checkOut >= todayISO());
    if (future) return window.alert(`${room.name} has upcoming bookings. Cancel or move them before deleting this category.`);
    if (!window.confirm(`Delete the ${room.name} category? This can’t be undone.`)) return;
    updateStays(account.id, (d) => {
      d.rooms = d.rooms.filter((r) => r.id !== room.id);
      delete d.inventory[room.id];
      delete d.rates[room.id];
    });
  };

  return (
    <div>
      <PageHeader
        title="Room categories"
        description="The room types guests can book. Inventory and prices are set per category."
        actions={
          <Button size="sm" onClick={() => (setEditing(blank()), setIsNew(true))}>
            <Icon name="plus" className="h-4 w-4" /> Add category
          </Button>
        }
      />
      {editing && (
        <RoomForm
          room={editing}
          isNew={isNew}
          onCancel={() => setEditing(null)}
          onSave={(room) => {
            updateStays(account.id, (d) => {
              const i = d.rooms.findIndex((r) => r.id === room.id);
              if (i >= 0) d.rooms[i] = room;
              else d.rooms.push(room);
            });
            setEditing(null);
          }}
        />
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {data.rooms.map((r) => (
          <Panel key={r.id}>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl">{r.name}</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Sleeps {r.sleeps} · {r.bed}
                    {r.size && ` · ${r.size}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold">{formatPrice(r.basePrice)}</p>
                  <p className="text-xs text-ink-muted">base / night</p>
                </div>
              </div>
              <p className="mt-3 text-sm">
                <span className="font-semibold">{r.units}</span> <span className="text-ink-muted">{r.units === 1 ? "room" : "rooms"} in this category</span>
              </p>
              {r.features.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {r.features.map((f) => (
                    <li key={f} className="rounded-full bg-sand px-2.5 py-1 text-xs">{f}</li>
                  ))}
                </ul>
              )}
              <div className="mt-4 flex gap-2 border-t border-ink/10 pt-4">
                <Button size="sm" variant="outline" onClick={() => (setEditing(r), setIsNew(false), window.scrollTo({ top: 0, behavior: "smooth" }))}>
                  <Icon name="edit" className="h-4 w-4" /> Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => remove(r)}>
                  <Icon name="trash" className="h-4 w-4" /> Delete
                </Button>
              </div>
            </div>
          </Panel>
        ))}
      </div>
      {data.rooms.length === 0 && !editing && <p className="text-ink-muted">No room categories yet. Add your first one.</p>}
      <p className="mt-6 text-xs text-ink-muted">Changes here update what guests see when booking{data.property.status === "live" ? "" : " once your listing is live"}.</p>
    </div>
  );
}

function RoomForm({ room, isNew, onSave, onCancel }: { room: RoomCategory; isNew: boolean; onSave: (r: RoomCategory) => void; onCancel: () => void }) {
  const [r, setR] = useState({ ...room, features: room.features.join(", ") });
  const [error, setError] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (r.name.trim().length < 2) return setError("Give the category a name.");
    if (!(r.basePrice > 0)) return setError("Set a base nightly price.");
    if (!(r.units > 0)) return setError("How many rooms of this type do you have?");
    onSave({ ...r, name: r.name.trim(), features: r.features.split(",").map((f) => f.trim()).filter(Boolean) });
  };
  return (
    <Panel title={isNew ? "New room category" : `Edit ${room.name}`} className="mb-6 ring-2 ring-forest/20">
      <form onSubmit={submit} className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3" noValidate>
        <Field label="Name" className="sm:col-span-2 lg:col-span-1">
          <TextInput value={r.name} onChange={(e) => setR({ ...r, name: e.target.value })} placeholder="e.g. Deluxe River View" />
        </Field>
        <Field label="Base price per night (₹)">
          <TextInput type="number" min={0} value={r.basePrice || ""} onChange={(e) => setR({ ...r, basePrice: Number(e.target.value) })} />
        </Field>
        <Field label="Number of rooms">
          <TextInput type="number" min={1} value={r.units || ""} onChange={(e) => setR({ ...r, units: Number(e.target.value) })} />
        </Field>
        <Field label="Sleeps">
          <TextInput type="number" min={1} max={12} value={r.sleeps} onChange={(e) => setR({ ...r, sleeps: Number(e.target.value) })} />
        </Field>
        <Field label="Beds">
          <TextInput value={r.bed} onChange={(e) => setR({ ...r, bed: e.target.value })} />
        </Field>
        <Field label="Size">
          <TextInput value={r.size} onChange={(e) => setR({ ...r, size: e.target.value })} placeholder="e.g. 250 sq ft" />
        </Field>
        <Field label="Features" hint="Separate with commas." className="sm:col-span-2 lg:col-span-3">
          <TextInput value={r.features} onChange={(e) => setR({ ...r, features: e.target.value })} placeholder="Balcony, River view, Breakfast included" />
        </Field>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-3">
          <Button type="submit">{isNew ? "Add category" : "Save changes"}</Button>
          <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
          {error && <span className="text-sm text-clay" role="alert">{error}</span>}
        </div>
      </form>
    </Panel>
  );
}
