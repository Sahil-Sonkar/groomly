import { appointmentTime, toMinutes } from "./format";
import type { TimeSlot } from "../types";

const LEAD_MS = 60 * 60 * 1000;

export function buildSlots(input: {
  date: string;
  staffId: string;
  durationMin: number;
  open: string;
  close: string;
  isBlocked: (start: string) => boolean;
  now?: Date;
}): TimeSlot[] {
  const now = input.now ?? new Date();
  const openMin = toMinutes(input.open);
  const closeMin = toMinutes(input.close);
  const slots: TimeSlot[] = [];

  for (let mins = openMin; mins + input.durationMin <= closeMin; mins += 30) {
    const start = toLabel(mins);
    let available = !input.isBlocked(start) && !isHashedBusy(input.date, input.staffId, start);
    if (available) {
      for (let step = mins + 30; step < mins + input.durationMin; step += 30) {
        const marker = toLabel(step);
        if (input.isBlocked(marker) || isHashedBusy(input.date, input.staffId, marker)) {
          available = false;
          break;
        }
      }
    }
    if (available && appointmentTime(input.date, start).getTime() - now.getTime() < LEAD_MS) {
      available = false;
    }
    slots.push({
      id: `${input.staffId}-${input.date}-${start}`,
      start,
      available,
    });
  }

  return slots;
}

function toLabel(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function isHashedBusy(date: string, staffId: string, start: string) {
  return hash(`${date}|${staffId}|${start}`) % 7 === 0;
}

function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}
