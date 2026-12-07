/**
 * Booking-success hook shared by every booking adapter. Fires a DOM event
 * the analytics module listens for (`book_call`), with no personal data:
 * no name, email, intake answers or booking uid.
 */
export const BOOKING_SUCCESS_EVENT = "alc:book_call";

export type BookingSuccessDetail = { provider: "calcom" | "calendly"; eventTypeId: number | null };

export function emitBookingSuccess(detail: BookingSuccessDetail): void {
  window.dispatchEvent(new CustomEvent<BookingSuccessDetail>(BOOKING_SUCCESS_EVENT, { detail }));
}

/** Subscribe to booking success. Returns an unsubscribe function. */
export function onBookingSuccess(callback: (detail: BookingSuccessDetail) => void): () => void {
  const listener = (event: Event) => callback((event as CustomEvent<BookingSuccessDetail>).detail);
  window.addEventListener(BOOKING_SUCCESS_EVENT, listener);
  return () => window.removeEventListener(BOOKING_SUCCESS_EVENT, listener);
}
