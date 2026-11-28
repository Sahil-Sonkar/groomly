import { Link } from "react-router-dom";
import { SalonCard } from "../components/SalonCard";
import { buttonClass, EmptyState, Skeleton } from "../components/ui";
import { areaById, areas } from "../data/locations";
import { useSalon } from "../hooks/useSalons";
import { hoursToday, isOpenAt } from "../lib/format";
import { distanceKm } from "../lib/geo";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { useAppStore } from "../store";
import type { GeoPoint, SalonSummary } from "../types";

export function FavouritesScreen() {
  useDocumentTitle("Favourites");
  const favourites = useAppStore((state) => state.favourites);
  const locationId = useAppStore((state) => state.locationId);
  const origin = areas.find((area) => area.id === locationId) ?? areas[0];

  return (
    <main className="px-5 pt-6 lg:px-10">
      <h1 className="text-[28px] font-semibold tracking-[-0.04em]">Favourites</h1>
      <p className="mt-1 text-[15px] text-mute">Salons you saved on this device.</p>
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {favourites.length === 0 ? (
          <div className="lg:col-span-3">
            <EmptyState
              title="No saved salons"
              body="Tap the heart on a salon and it will stay here."
              action={
                <Link to="/explore" className={buttonClass()}>
                  Browse salons
                </Link>
              }
            />
          </div>
        ) : (
          favourites.map((id) => <SavedSalon key={id} id={id} origin={origin} />)
        )}
      </div>
    </main>
  );
}

function SavedSalon({ id, origin }: { id: string; origin: (typeof areas)[number] }) {
  const { status, data, error } = useSalon(id);
  const toggleFavourite = useAppStore((state) => state.toggleFavourite);

  if (status === "loading") return <Skeleton className="h-64" />;
  if (!data) {
    return <EmptyState title="Saved salon unavailable" body={error ?? "It is no longer in the catalogue."} />;
  }

  return <SalonCard salon={toSummary(data, origin)} saved onToggle={() => toggleFavourite(id)} />;
}

function toSummary(salon: NonNullable<ReturnType<typeof useSalon>["data"]>, origin: GeoPoint): SalonSummary {
  const area = areaById(salon.areaId);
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
    openNow: isOpenAt(salon.hours),
    hoursLabel: hoursToday(salon.hours),
    cover: salon.cover,
    priceFrom: Math.min(...salon.services.map((service) => service.priceInr)),
    distanceKm: distanceKm(origin, salon),
    categories: [...new Set(salon.services.map((service) => service.category))],
  };
}
