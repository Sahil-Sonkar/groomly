import type { Booking } from "../types";

let readBookings: () => Booking[] = () => [];

/** Lets the sample API see bookings the screen has already saved. */
export function bindBookings(reader: () => Booking[]) {
  readBookings = reader;
}

export function currentBookings() {
  return readBookings();
}
