"use client";

import { useBookings } from "@/lib/bookings";
import { sampleBooking } from "@/data/sample";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { PassportDetails } from "./PassportDetails";

export function PassportByCode({ code }: { code: string }) {
  const { hydrated, findByCode } = useBookings();
  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-sand/60" aria-busy="true" />;
  const booking = findByCode(code);

  if (!booking) {
    return (
      <EmptyState icon="passport" title={`No passport found for ${code}`}>
        <p>Check the code on your booking confirmation. In this preview, passports are saved in the browser where the booking was made.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/passport#find">Try another code</ButtonLink>
          <ButtonLink href="/hotels" variant="outline">Find a hotel</ButtonLink>
        </div>
      </EmptyState>
    );
  }

  return (
    <>
      {booking.code === sampleBooking.code && (
        <p className="mb-6 flex items-center gap-2 rounded-xl bg-clay-soft px-4 py-3 text-sm text-ink">
          <Icon name="info" className="h-4 w-4 shrink-0 text-clay" />
          This is a sample passport. Book a stay to get your own code.
        </p>
      )}
      <PassportDetails booking={booking} />
    </>
  );
}
