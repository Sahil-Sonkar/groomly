import { CaretDown, MagnifyingGlass, MapPin } from "@phosphor-icons/react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CategoryRail, FocusChips } from "../components/Filters";
import { LocationSheet } from "../components/LocationSheet";
import { SalonCard } from "../components/SalonCard";
import { Button, EmptyState, Skeleton } from "../components/ui";
import { areas } from "../data/locations";
import { useSalonList } from "../hooks/useSalons";
import { appointmentTime, firstName, formatDate, formatSlot, greeting } from "../lib/format";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { useAppStore } from "../store";
import type { GenderFocus, ServiceCategory } from "../types";

export function Home() {
  useDocumentTitle("Home");
  const navigate = useNavigate();
  const session = useAppStore((state) => state.session);
  const locationId = useAppStore((state) => state.locationId);
  const favourites = useAppStore((state) => state.favourites);
  const toggleFavourite = useAppStore((state) => state.toggleFavourite);
  const bookings = useAppStore((state) => state.bookings);
  const origin = areas.find((area) => area.id === locationId) ?? areas[0];
  const [focus, setFocus] = useState<"all" | GenderFocus>("all");
  const [query, setQuery] = useState("");
  const [sheet, setSheet] = useState(false);

  const { status, data, error, retry } = useSalonList({
    q: "",
    focus,
    category: "all",
    openNow: false,
    minRating: 0,
    priceBand: "any",
    sort: "nearest",
    origin: { lat: origin.lat, lng: origin.lng },
  });

  const upcoming = bookings
    .filter((booking) => booking.status === "upcoming")
    .sort((a, b) => appointmentTime(a.date, a.slot).getTime() - appointmentTime(b.date, b.slot).getTime())[0];

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (focus !== "all") params.set("focus", focus);
    navigate(`/explore?${params.toString()}`);
  }

  function onCategory(category: "all" | ServiceCategory) {
    const params = new URLSearchParams({ category });
    if (focus !== "all") params.set("focus", focus);
    navigate(`/explore?${params.toString()}`);
  }

  return (
    <main className="px-5 pt-6 lg:px-10 lg:pt-8">
      <div className="flex items-start justify-between gap-4">
        <button type="button" className="flex items-center gap-2 text-left" onClick={() => setSheet(true)}>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-ivory-deep text-ink">
            <MapPin size={18} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-[12px] text-mute">{origin.city}</span>
            <span className="flex items-center gap-1 text-[15px] font-semibold text-ink">
              {origin.label}
              <CaretDown size={14} aria-hidden="true" />
            </span>
          </span>
        </button>
        <Link
          to="/profile"
          className="grid h-11 w-11 place-items-center rounded-full bg-charcoal text-[13px] font-semibold text-ivory"
          aria-label="Profile"
        >
          {initials(session?.name ?? "Arjun Mehta")}
        </Link>
      </div>

      <h1 className="mt-6 text-[28px] leading-tight font-semibold tracking-[-0.04em] text-ink">
        {greeting()}, {firstName(session?.name ?? "Arjun Mehta")}
      </h1>
      <p className="mt-1 text-[15px] text-mute">Find a salon, compare the price, and book a chair.</p>

      <form onSubmit={onSearch} className="mt-5">
        <label className="flex min-h-12 items-center gap-2 rounded-2xl bg-ivory-deep px-3">
          <MagnifyingGlass size={18} className="text-mute" aria-hidden="true" />
          <span className="sr-only">Search salons</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Salon, area, or service"
            className="w-full bg-transparent py-3 text-[16px] text-ink outline-none placeholder:text-mute"
          />
        </label>
      </form>

      {upcoming ? (
        <Link
          to={`/bookings/${upcoming.id}`}
          className="mt-4 flex items-center justify-between gap-4 rounded-[20px] bg-charcoal px-4 py-4 text-ivory"
        >
          <span>
            <span className="block text-[12px] text-[#d9d2c6]">Upcoming</span>
            <span className="mt-1 block text-[16px] font-semibold">{upcoming.salonName}</span>
            <span className="mt-1 block text-[13px] text-[#d9d2c6]">
              {formatDate(upcoming.date)}, {formatSlot(upcoming.slot)}
            </span>
          </span>
          <span className="text-[13px] font-semibold">View</span>
        </Link>
      ) : null}

      <div className="mt-6">
        <FocusChips value={focus} onChange={setFocus} />
      </div>

      <div className="mt-5">
        <CategoryRail value="all" onChange={onCategory} />
      </div>

      <div className="mt-8 flex items-end justify-between gap-3">
        <h2 className="text-[20px] font-semibold tracking-[-0.03em]">Near {origin.label}</h2>
        <Link to="/explore" className="text-[13px] font-semibold text-copper-ink">
          See all
        </Link>
      </div>

      <div className="mt-4 grid gap-4 pb-6 lg:grid-cols-3">
        {status === "loading" ? (
          <>
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </>
        ) : null}
        {status === "error" ? (
          <div className="lg:col-span-3">
            <EmptyState
              title="Salons did not load"
              body={error ?? "Try again in a moment."}
              action={<Button onClick={retry}>Try again</Button>}
            />
          </div>
        ) : null}
        {status === "ready" && data.length === 0 ? (
          <div className="lg:col-span-3">
            <EmptyState
              title="Nothing nearby"
              body="Try another neighbourhood, or switch the salon type."
              action={<Button onClick={() => setSheet(true)}>Change location</Button>}
            />
          </div>
        ) : null}
        {status === "ready"
          ? data.slice(0, 6).map((salon) => (
              <SalonCard
                key={salon.id}
                salon={salon}
                saved={favourites.includes(salon.id)}
                onToggle={() => toggleFavourite(salon.id)}
              />
            ))
          : null}
      </div>

      <LocationSheet open={sheet} onClose={() => setSheet(false)} />
    </main>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
