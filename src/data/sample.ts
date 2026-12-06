import type { Booking } from "@/lib/types";

/** A fixed example so visitors can preview a Digital Passport before booking. */
export const sampleBooking: Booking = {
  code: "K7QM4XPA",
  hotelSlug: "ganga-terrace-retreat",
  roomId: "river",
  checkIn: "2027-03-12",
  checkOut: "2027-03-15",
  guests: 2,
  nights: 3,
  roomTotal: 18600,
  taxes: 2232,
  total: 20832,
  guest: { fullName: "Sample Traveller", email: "traveller@example.com", phone: "+91 98765 43210" },
  createdAt: "2027-01-20T10:00:00.000Z",
};
