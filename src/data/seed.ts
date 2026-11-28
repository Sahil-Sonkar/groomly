import { getCatalogSalon } from "./catalog";
import { areaById } from "./locations";
import { addDays, toIsoDate } from "../lib/format";
import type { Booking } from "../types";

function must(id: string) {
  const salon = getCatalogSalon(id);
  if (!salon) throw new Error(`Missing salon ${id}`);
  return salon;
}

function booking(input: {
  id: string;
  salonId: string;
  serviceSlug: string;
  staffIndex: number;
  dayOffset: number;
  slot: string;
  status: Booking["status"];
  paymentMethod: Booking["paymentMethod"];
}): Booking {
  const salon = must(input.salonId);
  const service = salon.services.find((item) => item.id.endsWith(`-${input.serviceSlug}`));
  const staff = salon.staff[input.staffIndex];
  if (!service || !staff) throw new Error(`Bad seed for ${input.id}`);
  const area = areaById(salon.areaId);
  const date = toIsoDate(addDays(new Date(), input.dayOffset));
  return {
    id: input.id,
    salonId: salon.id,
    serviceId: service.id,
    staffId: staff.id,
    date,
    slot: input.slot,
    priceInr: service.priceInr,
    status: input.status,
    paymentMethod: input.paymentMethod,
    createdAt: new Date().toISOString(),
    salonName: salon.name,
    serviceName: service.name,
    staffName: staff.name,
    area: area.label,
    city: area.city,
    address: salon.address,
  };
}

export function seedBookings(): Booking[] {
  return [
    booking({
      id: "GRM-1842",
      salonId: "atelier-north",
      serviceSlug: "signature",
      staffIndex: 0,
      dayOffset: 2,
      slot: "11:30",
      status: "upcoming",
      paymentMethod: "upi",
    }),
    booking({
      id: "GRM-1904",
      salonId: "sable-studio",
      serviceSlug: "mens-cut",
      staffIndex: 2,
      dayOffset: 6,
      slot: "16:00",
      status: "upcoming",
      paymentMethod: "card",
    }),
    booking({
      id: "GRM-1733",
      salonId: "house-of-razor",
      serviceSlug: "classic",
      staffIndex: 0,
      dayOffset: -18,
      slot: "13:00",
      status: "completed",
      paymentMethod: "salon",
    }),
    booking({
      id: "GRM-1660",
      salonId: "the-groom-room",
      serviceSlug: "executive",
      staffIndex: 0,
      dayOffset: -40,
      slot: "10:30",
      status: "cancelled",
      paymentMethod: "upi",
    }),
  ];
}

export const seedFavourites = ["atelier-north", "mirah-and-co", "velour-men"];
