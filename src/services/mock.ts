import { getCatalogSalon, catalog } from "../data/catalog";
import { areaById } from "../data/locations";
import { distanceKm } from "../lib/geo";
import { canCancel, hoursToday, isOpenAt, parseIsoDate } from "../lib/format";
import { buildSlots } from "../lib/slots";
import type {
  CreateBookingInput,
  Salon,
  SalonQuery,
  SalonSummary,
  Service,
  Staff,
} from "../types";
import { currentBookings } from "./bridge";
import { ApiError, type GroomlyApi } from "./contract";

const DEMO_CODE = "482916";
const RADIUS_KM = 40;

export const mockApi: GroomlyApi = {
  async requestOtp(phone) {
    if (!/^[6-9]\d{9}$/.test(phone)) throw new ApiError("Enter a valid Indian mobile number.");
  },

  async verifyOtp(phone, code) {
    if (code !== DEMO_CODE) throw new ApiError("That code is not correct.");
    return { phone, name: "Arjun Mehta" };
  },

  async listSalons(query) {
    const now = new Date();
    const ranked = catalog
      .map((salon) => toSummary(salon, query.origin, now))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    const searching = query.q.trim().length > 0;
    const nearby = ranked.filter((salon) => salon.distanceKm <= RADIUS_KM);
    const pool = searching ? ranked : nearby.length > 0 ? nearby : ranked.slice(0, 1);

    const filtered = pool.filter((salon) => {
      if (!matchesFocus(salon.focus, query.focus)) return false;
      if (query.category !== "all" && !salon.categories.includes(query.category)) return false;
      if (query.openNow && !salon.openNow) return false;
      if (salon.rating < query.minRating) return false;
      if (!matchesPrice(salon.priceFrom, query.priceBand)) return false;
      if (!matchesQuery(salon, query.q)) return false;
      return true;
    });

    if (query.sort === "rating") {
      filtered.sort((a, b) => b.rating - a.rating || a.distanceKm - b.distanceKm);
    } else if (query.sort === "price") {
      filtered.sort((a, b) => a.priceFrom - b.priceFrom || a.distanceKm - b.distanceKm);
    } else {
      filtered.sort((a, b) => a.distanceKm - b.distanceKm);
    }

    return filtered;
  },

  async getSalon(id) {
    return getCatalogSalon(id);
  },

  async getSlots(query) {
    const { salon, service } = requireService(query.salonId, query.serviceId);
    const day = parseIsoDate(query.date);
    if (salon.hours.closedWeekdays.includes(day.getDay())) return [];

    const staffIds =
      query.staffId === "first" ? salon.staff.map((person) => person.id) : [query.staffId];
    if (query.staffId !== "first" && !salon.staff.some((person) => person.id === query.staffId)) {
      throw new ApiError("Choose a stylist again.");
    }

    const blocked = blockedKeys(query.date);
    const merged = new Map<string, boolean>();
    for (const staffId of staffIds) {
      const slots = buildSlots({
        date: query.date,
        staffId,
        durationMin: service.durationMin,
        open: salon.hours.open,
        close: salon.hours.close,
        isBlocked: (start) => blocked.has(`${staffId}|${start}`),
      });
      for (const slot of slots) {
        merged.set(slot.start, (merged.get(slot.start) ?? false) || slot.available);
      }
    }

    return [...merged.entries()].map(([start, available]) => ({
      id: `${query.staffId}-${query.date}-${start}`,
      start,
      available,
    }));
  },

  async createBooking(input) {
    const { salon, service } = requireService(input.salonId, input.serviceId);
    const staff = await resolveStaff(salon, service, input);
    const slots = buildSlots({
      date: input.date,
      staffId: staff.id,
      durationMin: service.durationMin,
      open: salon.hours.open,
      close: salon.hours.close,
      isBlocked: (start) => blockedKeys(input.date).has(`${staff.id}|${start}`),
    });
    const slot = slots.find((item) => item.start === input.slot);
    if (!slot?.available) throw new ApiError("That time is no longer open.");

    const area = areaById(salon.areaId);
    return {
      id: nextBookingId(),
      salonId: salon.id,
      serviceId: service.id,
      staffId: staff.id,
      date: input.date,
      slot: input.slot,
      priceInr: service.priceInr,
      status: "upcoming",
      paymentMethod: input.paymentMethod,
      createdAt: new Date().toISOString(),
      salonName: salon.name,
      serviceName: service.name,
      staffName: staff.name,
      area: area.label,
      city: area.city,
      address: salon.address,
    };
  },

  async cancelBooking(id) {
    const booking = currentBookings().find((item) => item.id === id);
    if (!booking) throw new ApiError("That booking could not be found.");
    if (booking.status !== "upcoming") throw new ApiError("This booking can no longer be cancelled.");
    if (!canCancel(booking.date, booking.slot)) {
      throw new ApiError("This appointment is inside the 3-hour window.");
    }
    return { id, status: "cancelled" };
  },
};

function requireService(salonId: string, serviceId: string) {
  const salon = getCatalogSalon(salonId);
  if (!salon) throw new ApiError("That salon is no longer listed.");
  const service = salon.services.find((item) => item.id === serviceId);
  if (!service) throw new ApiError("That service is no longer listed.");
  return { salon, service };
}

async function resolveStaff(salon: Salon, service: Service, input: CreateBookingInput): Promise<Staff> {
  if (input.staffId !== "first") {
    const staff = salon.staff.find((person) => person.id === input.staffId);
    if (!staff) throw new ApiError("Choose a stylist again.");
    return staff;
  }
  const ranked = [...salon.staff].sort((a, b) => b.rating - a.rating);
  for (const staff of ranked) {
    const slots = buildSlots({
      date: input.date,
      staffId: staff.id,
      durationMin: service.durationMin,
      open: salon.hours.open,
      close: salon.hours.close,
      isBlocked: (start) => blockedKeys(input.date).has(`${staff.id}|${start}`),
    });
    if (slots.some((slot) => slot.start === input.slot && slot.available)) return staff;
  }
  throw new ApiError("That time is no longer open.");
}

function blockedKeys(date: string) {
  return new Set(
    currentBookings()
      .filter((booking) => booking.status === "upcoming" && booking.date === date)
      .map((booking) => `${booking.staffId}|${booking.slot}`),
  );
}

function nextBookingId() {
  const used = new Set(currentBookings().map((booking) => booking.id));
  let id = "";
  do {
    id = `GRM-${1000 + Math.floor(Math.random() * 9000)}`;
  } while (used.has(id));
  return id;
}

function toSummary(salon: Salon, origin: SalonQuery["origin"], now: Date): SalonSummary {
  const area = areaById(salon.areaId);
  const categories = [...new Set(salon.services.map((service) => service.category))];
  return {
    id: salon.id,
    name: salon.name,
    focus: salon.focus,
    tagline: salon.tagline,
    rating: salon.rating,
    reviewCount: salon.reviewCount,
    area: area.label,
    city: area.city,
    address: salon.address,
    lat: salon.lat,
    lng: salon.lng,
    openNow: isOpenAt(salon.hours, now),
    hoursLabel: hoursToday(salon.hours, now),
    cover: salon.cover,
    priceFrom: Math.min(...salon.services.map((service) => service.priceInr)),
    distanceKm: distanceKm(origin, salon),
    categories,
  };
}

function matchesFocus(focus: Salon["focus"], filter: SalonQuery["focus"]) {
  if (filter === "all") return true;
  if (filter === "unisex") return focus === "unisex";
  return focus === filter || focus === "unisex";
}

function matchesPrice(priceFrom: number, band: SalonQuery["priceBand"]) {
  if (band === "under-800") return priceFrom < 800;
  if (band === "800-2000") return priceFrom >= 800 && priceFrom <= 2000;
  if (band === "over-2000") return priceFrom > 2000;
  return true;
}

function matchesQuery(salon: SalonSummary, raw: string) {
  const q = raw.trim().toLowerCase();
  if (!q) return true;
  const full = getCatalogSalon(salon.id);
  const serviceNames = full?.services.map((service) => service.name).join(" ") ?? "";
  const haystack = `${salon.name} ${salon.area} ${salon.city} ${salon.tagline} ${serviceNames}`.toLowerCase();
  return haystack.includes(q);
}
