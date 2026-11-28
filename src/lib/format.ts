import type { BookingStatus, GenderFocus, Hours, PaymentMethod } from "../types";

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function inr(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatSlot(hhmm: string) {
  const [hRaw, mRaw] = hhmm.split(":");
  const h = Number(hRaw);
  const m = Number(mRaw);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatDate(iso: string) {
  const date = parseIsoDate(iso);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

export function formatWeekday(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(parseIsoDate(iso));
}

export function parseIsoDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1, 12, 0, 0, 0);
}

export function toIsoDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(base: Date, days: number) {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  next.setHours(12, 0, 0, 0);
  return next;
}

export function formatPhone(digits: string) {
  const d = digits.replace(/\D/g, "").slice(0, 10);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)} ${d.slice(5)}`;
}

export function digitsOnly(value: string, max: number) {
  return value.replace(/\D/g, "").slice(0, max);
}

export function isIndianMobile(digits: string) {
  return /^[6-9]\d{9}$/.test(digits);
}

export function isUpiId(value: string) {
  return /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(value.trim());
}

export function luhn(num: string) {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i -= 1) {
    let n = Number(num[i]);
    if (Number.isNaN(n)) return false;
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return num.length > 0 && sum % 10 === 0;
}

export function formatCard(digits: string) {
  return digits.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function expiryIsValid(value: string, now = new Date()) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const current = now.getFullYear() * 12 + now.getMonth();
  return year * 12 + (month - 1) >= current;
}

export function focusLabel(focus: GenderFocus) {
  if (focus === "men") return "Men";
  if (focus === "women") return "Women";
  return "Unisex";
}

export function paymentLabel(method: PaymentMethod) {
  if (method === "upi") return "UPI";
  if (method === "card") return "Card";
  return "Pay at salon";
}

export function statusLabel(status: BookingStatus) {
  if (status === "upcoming") return "Upcoming";
  if (status === "completed") return "Completed";
  return "Cancelled";
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || "there";
}

export function greeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function isOpenAt(hours: Hours, now = new Date()) {
  if (hours.closedWeekdays.includes(now.getDay())) return false;
  const minutes = now.getHours() * 60 + now.getMinutes();
  return minutes >= toMinutes(hours.open) && minutes < toMinutes(hours.close);
}

export function scheduleLine(hours: Hours) {
  const range = `${formatSlot(hours.open)} - ${formatSlot(hours.close)}`;
  if (hours.closedWeekdays.length === 0) return `Open daily, ${range}`;
  const names = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
  const closed = hours.closedWeekdays.map((day) => names[day]).join(", ");
  return `Closed ${closed}. Other days ${range}`;
}

export function hoursToday(hours: Hours, now = new Date()) {
  if (hours.closedWeekdays.includes(now.getDay())) {
    const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return `Closed ${names[now.getDay()]}`;
  }
  return `${formatSlot(hours.open)} - ${formatSlot(hours.close)}`;
}

export function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function appointmentTime(date: string, slot: string) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = slot.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

export function canCancel(date: string, slot: string, now = new Date()) {
  return appointmentTime(date, slot).getTime() - now.getTime() > 3 * 60 * 60 * 1000;
}

export function formatKm(km: number) {
  if (km < 1) {
    const metres = Math.max(100, Math.round((km * 1000) / 50) * 50);
    return `${metres} m`;
  }
  const rounded = km < 10 ? Math.round(km * 10) / 10 : Math.round(km);
  return `${rounded} km`;
}
