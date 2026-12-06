import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDestination, getHotel, getPartners } from "@/lib/queries";
import { Checkout } from "@/components/booking/Checkout";

export const metadata: Metadata = { title: "Complete your booking", robots: { index: false } };

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ room?: string; checkIn?: string; checkOut?: string; guests?: string }>;
};

export default async function BookPage({ params, searchParams }: Props) {
  const hotel = getHotel((await params).slug);
  if (!hotel) notFound();
  const sp = await searchParams;
  const destination = getDestination(hotel.destinationSlug)!;
  return (
    <Checkout
      hotel={hotel}
      destination={destination}
      perkCount={getPartners({ destination: destination.slug }).length}
      roomId={sp.room}
      checkIn={sp.checkIn}
      checkOut={sp.checkOut}
      guests={Number(sp.guests) || 0}
    />
  );
}
