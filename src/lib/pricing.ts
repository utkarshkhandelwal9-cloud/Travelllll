/**
 * Indicative GST on hotel accommodation in India: 12% up to ₹7,500 per night, 18% above.
 * The platform adds no commission on top of the hotel's own rate.
 */
export function quote(nightlyRate: number, nights: number) {
  const roomTotal = nightlyRate * nights;
  const taxRate = nightlyRate > 7500 ? 0.18 : 0.12;
  const taxes = Math.round(roomTotal * taxRate);
  return { roomTotal, taxRate, taxes, commission: 0, total: roomTotal + taxes };
}
