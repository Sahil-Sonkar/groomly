export type GenderFocus = "men" | "women" | "unisex";

export type ServiceCategory = "cut" | "beard" | "colour" | "facial" | "spa" | "package";

export type PaymentMethod = "upi" | "card" | "salon";

export type BookingStatus = "upcoming" | "completed" | "cancelled";

export type PriceBand = "any" | "under-800" | "800-2000" | "over-2000";

export type SalonSort = "nearest" | "rating" | "price";

export type Hours = {
  open: string;
  close: string;
  /** 0 is Sunday. */
  closedWeekdays: number[];
};

export type Service = {
  id: string;
  name: string;
  category: ServiceCategory;
  durationMin: number;
  priceInr: number;
  detail: string;
};

export type Staff = {
  id: string;
  name: string;
  role: string;
  years: number;
  rating: number;
  photo: string;
  specialties: string[];
};

export type Review = {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
};

export type Salon = {
  id: string;
  name: string;
  focus: GenderFocus;
  tagline: string;
  about: string;
  rating: number;
  reviewCount: number;
  areaId: string;
  address: string;
  lat: number;
  lng: number;
  hours: Hours;
  cover: string;
  gallery: string[];
  amenities: string[];
  services: Service[];
  staff: Staff[];
  reviews: Review[];
};

export type SalonSummary = {
  id: string;
  name: string;
  focus: GenderFocus;
  tagline: string;
  rating: number;
  reviewCount: number;
  area: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  openNow: boolean;
  hoursLabel: string;
  cover: string;
  priceFrom: number;
  distanceKm: number;
  categories: ServiceCategory[];
};

export type TimeSlot = {
  id: string;
  start: string;
  available: boolean;
};

export type Booking = {
  id: string;
  salonId: string;
  serviceId: string;
  staffId: string;
  date: string;
  slot: string;
  priceInr: number;
  status: BookingStatus;
  paymentMethod: PaymentMethod;
  createdAt: string;
  salonName: string;
  serviceName: string;
  staffName: string;
  area: string;
  city: string;
  address: string;
};

export type Draft = {
  salonId: string;
  serviceId: string;
  /** A staff id, or "first" for the highest-rated stylist who is free. */
  staffId: string;
  date: string | null;
  slot: string | null;
};

export type Session = {
  phone: string;
  name: string;
};

export type GeoPoint = {
  lat: number;
  lng: number;
};

export type SalonQuery = {
  q: string;
  focus: "all" | GenderFocus;
  category: "all" | ServiceCategory;
  openNow: boolean;
  minRating: number;
  priceBand: PriceBand;
  sort: SalonSort;
  origin: GeoPoint;
};

export type SlotQuery = {
  salonId: string;
  serviceId: string;
  staffId: string;
  date: string;
};

export type CreateBookingInput = {
  salonId: string;
  serviceId: string;
  staffId: string;
  date: string;
  slot: string;
  paymentMethod: PaymentMethod;
};

export type Area = {
  id: string;
  label: string;
  city: string;
  lat: number;
  lng: number;
};

export type CatalogEdits = {
  created: Salon[];
  services: Array<{ salonId: string; service: Service }>;
  staff: Array<{ salonId: string; person: Staff }>;
};

export type CreateSalonInput = {
  name: string;
  focus: GenderFocus;
  areaId: string;
  address: string;
  tagline: string;
  about: string;
  open: string;
  close: string;
  closedWeekdays: number[];
  amenities: string[];
};

export type CreateServiceInput = {
  salonId: string;
  name: string;
  category: ServiceCategory;
  durationMin: number;
  priceInr: number;
  detail: string;
};

export type CreateStaffInput = {
  salonId: string;
  name: string;
  role: string;
  years: number;
  specialties: string;
};
