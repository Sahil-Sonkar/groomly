import { List, MapTrifold, MagnifyingGlass, MapPin, Sliders } from "@phosphor-icons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CategoryRail, FocusChips } from "../components/Filters";
import { LocationSheet } from "../components/LocationSheet";
import { MapPane } from "../components/MapPane";
import { SalonCard } from "../components/SalonCard";
import { Button, Chip, EmptyState, Sheet, Skeleton } from "../components/ui";
import { areas } from "../data/locations";
import { useSalonList } from "../hooks/useSalons";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { useAppStore } from "../store";
import type { GenderFocus, PriceBand, SalonSort, ServiceCategory } from "../types";

const sorts: Array<{ id: SalonSort; label: string }> = [
  { id: "nearest", label: "Nearest" },
  { id: "rating", label: "Top rated" },
  { id: "price", label: "Price" },
];

const bands: Array<{ id: PriceBand; label: string }> = [
  { id: "any", label: "Any price" },
  { id: "under-800", label: "Under ₹800" },
  { id: "800-2000", label: "₹800 to ₹2,000" },
  { id: "over-2000", label: "Over ₹2,000" },
];

export function Explore() {
  useDocumentTitle("Explore");
  const [params] = useSearchParams();
  const locationId = useAppStore((state) => state.locationId);
  const favourites = useAppStore((state) => state.favourites);
  const toggleFavourite = useAppStore((state) => state.toggleFavourite);
  const origin = areas.find((area) => area.id === locationId) ?? areas[0];
  const [q, setQ] = useState(params.get("q") ?? "");
  const [focus, setFocus] = useState<"all" | GenderFocus>((params.get("focus") as GenderFocus) || "all");
  const [category, setCategory] = useState<"all" | ServiceCategory>(
    (params.get("category") as ServiceCategory) || "all",
  );
  const [openNow, setOpenNow] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [priceBand, setPriceBand] = useState<PriceBand>("any");
  const [sort, setSort] = useState<SalonSort>("nearest");
  const [mode, setMode] = useState<"list" | "map">("list");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [placeOpen, setPlaceOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const mapRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (mode !== "map") return;
    mapRef.current?.scrollIntoView({ block: "start" });
  }, [mode]);

  useEffect(() => {
    setQ(params.get("q") ?? "");
    setFocus((params.get("focus") as GenderFocus) || "all");
    setCategory((params.get("category") as ServiceCategory) || "all");
  }, [params]);

  const query = useMemo(
    () => ({
      q,
      focus,
      category,
      openNow,
      minRating,
      priceBand,
      sort,
      origin: { lat: origin.lat, lng: origin.lng },
    }),
    [q, focus, category, openNow, minRating, priceBand, sort, origin.lat, origin.lng],
  );

  const { status, data, error, retry } = useSalonList(query);
  const advanced = Number(minRating > 0) + Number(priceBand !== "any");

  return (
    <main className="lg:grid lg:h-[100dvh] lg:grid-cols-[minmax(340px,440px)_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)]">
      <div className="px-5 pt-6 lg:col-span-2 lg:px-8 lg:pt-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-[28px] font-semibold tracking-[-0.04em]">Explore</h1>
            <button type="button" className="mt-1 flex items-center gap-1 text-[13px] font-medium text-mute" onClick={() => setPlaceOpen(true)}>
              <MapPin size={14} aria-hidden="true" />
              {origin.label}, {origin.city}
            </button>
          </div>
          <div className="flex rounded-full bg-ivory-deep p-1 lg:hidden">
            <button
              type="button"
              aria-label="Show list"
              aria-pressed={mode === "list"}
              className={`grid h-10 w-10 place-items-center rounded-full ${mode === "list" ? "bg-paper text-ink" : "text-mute"}`}
              onClick={() => setMode("list")}
            >
              <List size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Show map"
              aria-pressed={mode === "map"}
              className={`grid h-10 w-10 place-items-center rounded-full ${mode === "map" ? "bg-paper text-ink" : "text-mute"}`}
              onClick={() => setMode("map")}
            >
              <MapTrifold size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <label className="mt-4 flex min-h-12 items-center gap-2 rounded-2xl bg-ivory-deep px-3">
          <MagnifyingGlass size={18} className="text-mute" aria-hidden="true" />
          <span className="sr-only">Search salons</span>
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Salon, area, or service"
            className="w-full bg-transparent py-3 text-[16px] outline-none placeholder:text-mute"
          />
        </label>

        <div className="mt-4">
          <FocusChips value={focus} onChange={setFocus} />
        </div>
        <div className="mt-3 flex gap-2">
          <Chip selected={openNow} onClick={() => setOpenNow((value) => !value)}>
            Open now
          </Chip>
          <Chip selected={advanced > 0} onClick={() => setFiltersOpen(true)}>
            <Sliders size={14} aria-hidden="true" />
            Filters{advanced > 0 ? ` ${advanced}` : ""}
          </Chip>
        </div>
        <div className="mt-3">
          <CategoryRail value={category} onChange={setCategory} includeAll />
        </div>
        <div className="mt-4 mb-4 flex gap-2">
          {sorts.map((item) => (
            <Chip key={item.id} selected={sort === item.id} onClick={() => setSort(item.id)}>
              {item.label}
            </Chip>
          ))}
        </div>
      </div>

      <section className={`${mode === "map" ? "hidden lg:block" : ""} lg:overflow-y-auto lg:px-8 lg:pb-28`}>
        <div className="px-5 lg:px-0">
          {status === "ready" ? (
            <p className="mb-3 text-[13px] text-mute">
              {data.length} {data.length === 1 ? "salon" : "salons"}
            </p>
          ) : null}
          <div className="grid gap-4">
            {status === "loading" ? (
              <>
                <Skeleton className="h-64" />
                <Skeleton className="h-64" />
              </>
            ) : null}
            {status === "error" ? (
              <EmptyState title="Salons did not load" body={error ?? "Try again."} action={<Button onClick={retry}>Try again</Button>} />
            ) : null}
            {status === "ready" && data.length === 0 ? (
              <EmptyState
                title="No salons match"
                body="Clear a filter, or search a service such as beard, colour, or facial."
                action={
                  <Button
                    onClick={() => {
                      setQ("");
                      setFocus("all");
                      setCategory("all");
                      setOpenNow(false);
                      setMinRating(0);
                      setPriceBand("any");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : null}
            {status === "ready"
              ? data.map((salon) => (
                  <SalonCard
                    key={salon.id}
                    salon={salon}
                    saved={favourites.includes(salon.id)}
                    onToggle={() => toggleFavourite(salon.id)}
                  />
                ))
              : null}
          </div>
        </div>
      </section>

      <section
        ref={mapRef}
        className={`${mode === "list" ? "hidden lg:block" : "h-[calc(100dvh-4.5rem)]"} relative min-h-0 lg:h-full lg:overflow-hidden`}
      >
        <MapPane salons={data} origin={origin} activeId={activeId} onSelect={setActiveId} />
      </section>

      <Sheet open={filtersOpen} title="Filters" onClose={() => setFiltersOpen(false)}>
        <p className="text-[13px] font-medium text-ink">Rating</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            { id: 0, label: "Any rating" },
            { id: 4, label: "4.0 and up" },
            { id: 4.5, label: "4.5 and up" },
          ].map((item) => (
            <Chip key={item.id} selected={minRating === item.id} onClick={() => setMinRating(item.id)}>
              {item.label}
            </Chip>
          ))}
        </div>
        <p className="mt-5 text-[13px] font-medium text-ink">Starting price</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {bands.map((item) => (
            <Chip key={item.id} selected={priceBand === item.id} onClick={() => setPriceBand(item.id)}>
              {item.label}
            </Chip>
          ))}
        </div>
        <Button
          tone="secondary"
          className="mt-6 w-full"
          onClick={() => {
            setMinRating(0);
            setPriceBand("any");
          }}
        >
          Reset
        </Button>
      </Sheet>
      <LocationSheet open={placeOpen} onClose={() => setPlaceOpen(false)} />
    </main>
  );
}
