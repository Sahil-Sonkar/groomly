import type { CreateSalonInput, CreateServiceInput, CreateStaffInput, ServiceCategory } from "../types";

export const STUDIO_PHONE = "9820041837";

export const styleCategories: Array<{ id: ServiceCategory; label: string }> = [
  { id: "cut", label: "Cut" },
  { id: "beard", label: "Beard" },
  { id: "colour", label: "Colour" },
  { id: "facial", label: "Facial" },
  { id: "spa", label: "Spa" },
  { id: "package", label: "Package" },
];

export const staffRoles = ["Barber", "Senior barber", "Master barber", "Stylist", "Colourist", "Therapist"];

export const amenityOptions = ["Sanitised tools", "Hot towel", "UPI and cards", "Quiet room", "Parking", "Coffee"];

export const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function isStudioPhone(phone: string | undefined) {
  return phone === STUDIO_PHONE;
}

export function salonFieldErrors(input: CreateSalonInput) {
  const errors: Partial<Record<keyof CreateSalonInput, string>> = {};
  if (input.name.trim().length < 2) errors.name = "Enter the salon name.";
  if (!input.areaId) errors.areaId = "Choose an area.";
  if (input.address.trim().length < 6) errors.address = "Enter the street address.";
  if (input.tagline.trim().length < 8) errors.tagline = "Add a short line guests will see on the card.";
  if (input.about.trim().length < 12) errors.about = "Describe the room in a sentence or two.";
  if (!isTime(input.open) || !isTime(input.close) || input.open >= input.close) {
    errors.open = "Opening time has to be earlier than closing time.";
  }
  if (input.closedWeekdays.some((day) => day < 0 || day > 6)) errors.closedWeekdays = "Choose real weekdays.";
  if (input.amenities.length === 0) errors.amenities = "Pick at least one amenity.";
  return errors;
}

export function serviceFieldErrors(input: CreateServiceInput) {
  const errors: Partial<Record<"name" | "durationMin" | "priceInr" | "detail", string>> = {};
  if (input.name.trim().length < 2) errors.name = "Name this style.";
  if (!Number.isInteger(input.durationMin) || input.durationMin < 10 || input.durationMin > 180) {
    errors.durationMin = "Duration should be between 10 and 180 minutes.";
  }
  if (!Number.isInteger(input.priceInr) || input.priceInr < 100 || input.priceInr > 25000) {
    errors.priceInr = "Enter a price from ₹100 to ₹25,000.";
  }
  if (input.detail.trim().length < 8) errors.detail = "Add a short description.";
  return errors;
}

export function staffFieldErrors(input: CreateStaffInput) {
  const errors: Partial<Record<"name" | "role" | "years" | "specialties", string>> = {};
  if (input.name.trim().length < 2) errors.name = "Enter the barber's name.";
  if (!staffRoles.includes(input.role)) errors.role = "Choose a role.";
  if (!Number.isInteger(input.years) || input.years < 0 || input.years > 40) {
    errors.years = "Years should be between 0 and 40.";
  }
  const specialties = splitSpecialties(input.specialties);
  if (specialties.length === 0 || specialties.length > 4) errors.specialties = "Add one to four specialties, separated by commas.";
  if (specialties.some((item) => item.length < 2 || item.length > 28)) {
    errors.specialties = "Each specialty should be a short phrase.";
  }
  return errors;
}

export function splitSpecialties(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function firstError(errors: object) {
  return Object.values(errors).find((message): message is string => typeof message === "string");
}

function isTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
