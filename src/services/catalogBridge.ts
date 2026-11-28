import { catalog } from "../data/catalog";
import type { CatalogEdits, Salon, Service, Staff } from "../types";

const empty = (): CatalogEdits => ({ created: [], services: [], staff: [] });

let readEdits: () => CatalogEdits = empty;

/** Lets the sample API see salons, styles, and barbers saved from the studio desk. */
export function bindCatalog(reader: () => CatalogEdits) {
  readEdits = reader;
}

export function currentEdits() {
  return readEdits();
}

function withExtras(salon: Salon, services: Service[], staff: Staff[], edits: CatalogEdits): Salon {
  return {
    ...salon,
    services: [...services, ...edits.services.filter((item) => item.salonId === salon.id).map((item) => item.service)],
    staff: [...staff, ...edits.staff.filter((item) => item.salonId === salon.id).map((item) => item.person)],
  };
}

export function workingSalons(): Salon[] {
  const edits = currentEdits();
  const seeded = catalog.map((salon) => withExtras(salon, salon.services, salon.staff, edits));
  const created = edits.created.map((salon) => withExtras(salon, salon.services, salon.staff, edits));
  return [...created, ...seeded];
}

export function workingSalon(id: string) {
  return workingSalons().find((salon) => salon.id === id) ?? null;
}
