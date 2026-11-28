import type { Area } from "../types";

export const areas: Area[] = [
  { id: "bandra-west", label: "Bandra West", city: "Mumbai", lat: 19.0596, lng: 72.8295 },
  { id: "khar-west", label: "Khar West", city: "Mumbai", lat: 19.07, lng: 72.8376 },
  { id: "juhu", label: "Juhu", city: "Mumbai", lat: 19.1072, lng: 72.8263 },
  { id: "lower-parel", label: "Lower Parel", city: "Mumbai", lat: 18.9958, lng: 72.827 },
  { id: "worli", label: "Worli", city: "Mumbai", lat: 19.0178, lng: 72.8155 },
  { id: "colaba", label: "Colaba", city: "Mumbai", lat: 18.9068, lng: 72.8147 },
  { id: "andheri-west", label: "Andheri West", city: "Mumbai", lat: 19.1363, lng: 72.8296 },
  { id: "powai", label: "Powai", city: "Mumbai", lat: 19.1176, lng: 72.9046 },
  { id: "versova", label: "Versova", city: "Mumbai", lat: 19.135, lng: 72.812 },
  { id: "fort", label: "Fort", city: "Mumbai", lat: 18.9338, lng: 72.8356 },
  { id: "indiranagar", label: "Indiranagar", city: "Bengaluru", lat: 12.9784, lng: 77.6408 },
  { id: "koramangala", label: "Koramangala", city: "Bengaluru", lat: 12.9352, lng: 77.6245 },
  { id: "mg-road", label: "MG Road", city: "Bengaluru", lat: 12.9756, lng: 77.6068 },
  { id: "defence-colony", label: "Defence Colony", city: "New Delhi", lat: 28.5733, lng: 77.2295 },
  { id: "greater-kailash", label: "Greater Kailash", city: "New Delhi", lat: 28.5494, lng: 77.2342 },
  { id: "connaught-place", label: "Connaught Place", city: "New Delhi", lat: 28.6315, lng: 77.2167 },
  { id: "banjara-hills", label: "Banjara Hills", city: "Hyderabad", lat: 17.4156, lng: 78.4347 },
  { id: "jubilee-hills", label: "Jubilee Hills", city: "Hyderabad", lat: 17.4326, lng: 78.4071 },
];

export const cities = ["Mumbai", "Bengaluru", "New Delhi", "Hyderabad"] as const;

export function areaById(id: string) {
  const area = areas.find((item) => item.id === id);
  if (!area) throw new Error(`Unknown area: ${id}`);
  return area;
}
