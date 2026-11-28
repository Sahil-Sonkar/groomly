import type {
  CreateBookingInput,
  Salon,
  SalonQuery,
  SalonSummary,
  SlotQuery,
  TimeSlot,
  Booking,
} from "../types";

/**
 * The app talks only to this interface.
 * `mockApi` serves sample data. `createHttpApi` calls the same paths on
 * `VITE_API_BASE` when a shared backend is ready.
 *
 * Suggested tables: users, salons, services, staff, reviews, bookings, favourites.
 * Slots can be generated from staff hours minus existing bookings.
 * Payments should be a separate table keyed by booking id. This demo stores
 * only the method, and it never charges a real card or UPI id.
 */
export type GroomlyApi = {
  requestOtp: (phone: string) => Promise<void>;
  verifyOtp: (phone: string, code: string) => Promise<{ phone: string; name: string }>;
  listSalons: (query: SalonQuery) => Promise<SalonSummary[]>;
  getSalon: (id: string) => Promise<Salon | null>;
  getSlots: (query: SlotQuery) => Promise<TimeSlot[]>;
  createBooking: (input: CreateBookingInput) => Promise<Booking>;
  cancelBooking: (id: string) => Promise<{ id: string; status: "cancelled" }>;
};

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}
