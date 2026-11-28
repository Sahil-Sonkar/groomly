import type {
  Booking,
  CreateBookingInput,
  CreateSalonInput,
  CreateServiceInput,
  CreateStaffInput,
  Salon,
  SalonSummary,
  Service,
  SlotQuery,
  Staff,
  TimeSlot,
} from "../types";
import { ApiError, type GroomlyApi } from "./contract";

/**
 * REST client for a future Groomly API. Paths:
 * POST /v1/auth/otp            { phone }
 * POST /v1/auth/verify         { phone, code } -> { token, phone, name }
 * GET  /v1/salons
 * GET  /v1/salons/:id
 * GET  /v1/salons/:id/slots
 * POST /v1/bookings
 * POST /v1/bookings/:id/cancel
 * GET    /v1/admin/salons
 * POST   /v1/admin/salons
 * DELETE /v1/admin/salons/:id
 * POST   /v1/admin/salons/:id/services
 * DELETE /v1/admin/salons/:id/services/:serviceId
 * POST   /v1/admin/salons/:id/staff
 * DELETE /v1/admin/salons/:id/staff/:staffId
 */
export function createHttpApi(baseUrl: string): GroomlyApi {
  const base = baseUrl.replace(/\/$/, "");
  let token: string | null = null;

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const headers = new Headers(init?.headers);
    headers.set("Accept", "application/json");
    if (init?.body) headers.set("Content-Type", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);

    let response: Response;
    try {
      response = await fetch(`${base}${path}`, { ...init, headers });
    } catch {
      throw new ApiError("We could not reach Groomly. Check the connection and try again.");
    }

    if (!response.ok) {
      let message = "Something went wrong. Try again.";
      try {
        const body = (await response.json()) as { message?: string };
        if (body.message) message = body.message;
      } catch {
        message = response.status === 401 ? "Please log in again." : message;
      }
      throw new ApiError(message);
    }

    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  return {
    async requestOtp(phone) {
      await request<void>("/v1/auth/otp", {
        method: "POST",
        body: JSON.stringify({ phone }),
      });
    },

    async verifyOtp(phone, code) {
      const result = await request<{ token: string; phone: string; name: string }>("/v1/auth/verify", {
        method: "POST",
        body: JSON.stringify({ phone, code }),
      });
      token = result.token;
      return { phone: result.phone, name: result.name };
    },

    listSalons(query) {
      const params = new URLSearchParams({
        q: query.q,
        focus: query.focus,
        category: query.category,
        openNow: String(query.openNow),
        minRating: String(query.minRating),
        priceBand: query.priceBand,
        sort: query.sort,
        lat: String(query.origin.lat),
        lng: String(query.origin.lng),
      });
      return request<SalonSummary[]>(`/v1/salons?${params.toString()}`);
    },

    getSalon(id) {
      return request<Salon | null>(`/v1/salons/${encodeURIComponent(id)}`);
    },

    getSlots(query: SlotQuery) {
      const params = new URLSearchParams({
        serviceId: query.serviceId,
        staffId: query.staffId,
        date: query.date,
      });
      return request<TimeSlot[]>(`/v1/salons/${encodeURIComponent(query.salonId)}/slots?${params.toString()}`);
    },

    createBooking(input: CreateBookingInput) {
      return request<Booking>("/v1/bookings", {
        method: "POST",
        body: JSON.stringify(input),
      });
    },

    cancelBooking(id) {
      return request<{ id: string; status: "cancelled" }>(`/v1/bookings/${encodeURIComponent(id)}/cancel`, {
        method: "POST",
      });
    },

    listManagedSalons() {
      return request<Salon[]>("/v1/admin/salons");
    },

    createSalon(input: CreateSalonInput) {
      return request<Salon>("/v1/admin/salons", {
        method: "POST",
        body: JSON.stringify(input),
      });
    },

    deleteSalon(id) {
      return request<{ id: string }>(`/v1/admin/salons/${encodeURIComponent(id)}`, { method: "DELETE" });
    },

    createService(input: CreateServiceInput) {
      return request<Service>(`/v1/admin/salons/${encodeURIComponent(input.salonId)}/services`, {
        method: "POST",
        body: JSON.stringify(input),
      });
    },

    deleteService(salonId, serviceId) {
      return request<{ salonId: string; serviceId: string }>(
        `/v1/admin/salons/${encodeURIComponent(salonId)}/services/${encodeURIComponent(serviceId)}`,
        { method: "DELETE" },
      );
    },

    createStaff(input: CreateStaffInput) {
      return request<Staff>(`/v1/admin/salons/${encodeURIComponent(input.salonId)}/staff`, {
        method: "POST",
        body: JSON.stringify(input),
      });
    },

    deleteStaff(salonId, staffId) {
      return request<{ salonId: string; staffId: string }>(
        `/v1/admin/salons/${encodeURIComponent(salonId)}/staff/${encodeURIComponent(staffId)}`,
        { method: "DELETE" },
      );
    },
  };
}
