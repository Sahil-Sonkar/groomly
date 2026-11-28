import { Heart } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ActionBar, Button, EmptyState, Photo, Rating, ScreenHeader, Skeleton } from "../components/ui";
import { useSalon } from "../hooks/useSalons";
import { focusLabel, formatKm, inr, scheduleLine } from "../lib/format";
import { distanceKm } from "../lib/geo";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { useAppStore } from "../store";
import { areas } from "../data/locations";

export function SalonScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { status, data: salon, error, retry } = useSalon(id);
  const favourites = useAppStore((state) => state.favourites);
  const toggleFavourite = useAppStore((state) => state.toggleFavourite);
  const setDraft = useAppStore((state) => state.setDraft);
  const locationId = useAppStore((state) => state.locationId);
  const origin = areas.find((area) => area.id === locationId) ?? areas[0];
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [photo, setPhoto] = useState(0);

  useDocumentTitle(salon?.name ?? "Salon");

  useEffect(() => {
    setServiceId(salon?.services[0]?.id ?? null);
    setPhoto(0);
  }, [salon]);

  const selected = salon?.services.find((service) => service.id === serviceId) ?? null;
  const saved = salon ? favourites.includes(salon.id) : false;
  const km = salon && origin ? distanceKm(origin, salon) : 0;
  const gallery = salon ? [salon.cover, ...salon.gallery.filter((item) => item !== salon.cover)].slice(0, 3) : [];

  return (
    <main className="pb-28">
      <ScreenHeader
        title={salon?.name ?? "Salon"}
        fallback="/explore"
        action={
          salon ? (
            <button
              type="button"
              aria-label={saved ? "Remove from favourites" : "Save salon"}
              aria-pressed={saved}
              onClick={() => toggleFavourite(salon.id)}
              className="grid h-11 w-11 place-items-center rounded-full text-ink"
            >
              <Heart size={20} weight={saved ? "fill" : "regular"} className={saved ? "text-copper" : ""} />
            </button>
          ) : null
        }
      />

      <div className="px-5 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:px-10">
        <div>
          {status === "loading" ? <Skeleton className="aspect-[16/10]" /> : null}
          {status === "error" ? (
            <EmptyState title="Could not open this salon" body={error ?? "Try again."} action={<Button onClick={retry}>Try again</Button>} />
          ) : null}
          {status === "ready" && !salon ? (
            <EmptyState title="Salon not listed" body="It may have been removed from the sample catalogue." action={<Button onClick={() => navigate("/explore")}>Back to explore</Button>} />
          ) : null}
          {salon ? (
            <>
              <div className="overflow-hidden rounded-[20px]">
                <Photo
                  src={gallery[photo] ?? salon.cover}
                  alt={`${salon.name} in ${salon.address}`}
                  className="aspect-[16/10] w-full"
                  priority
                />
              </div>
              {gallery.length > 1 ? (
                <div className="mt-3 flex gap-2">
                  {gallery.map((src, index) => (
                    <button
                      key={src}
                      type="button"
                      aria-label={`Photo ${index + 1}`}
                      onClick={() => setPhoto(index)}
                      className={`overflow-hidden rounded-xl ring-2 ${photo === index ? "ring-copper-ink" : "ring-transparent"}`}
                    >
                      <Photo src={src} alt="" className="h-16 w-20" />
                    </button>
                  ))}
                </div>
              ) : null}

              <p className="mt-5 text-[13px] text-mute">
                {focusLabel(salon.focus)} · {formatKm(km)}
              </p>
              <h2 className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.04em]">{salon.name}</h2>
              <div className="mt-2">
                <Rating value={salon.rating} count={salon.reviewCount} />
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-ink">{salon.tagline}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-mute">{salon.about}</p>
              <p className="mt-4 text-[14px] leading-relaxed text-ink">{salon.address}</p>
              <p className="mt-1 text-[14px] text-mute">{scheduleLine(salon.hours)}</p>
              <p className="mt-4 text-[14px] leading-relaxed text-mute">{salon.amenities.join(", ")}.</p>
              <a
                className="mt-3 inline-block text-[14px] font-semibold text-copper-ink"
                href={`https://www.google.com/maps/search/?api=1&query=${salon.lat},${salon.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                Open in Maps
              </a>

              <h3 className="mt-8 text-[18px] font-semibold">Stylists</h3>
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {salon.staff.map((person) => (
                  <div key={person.id} className="w-36 shrink-0">
                    <Photo src={person.photo} alt="" className="h-20 w-20 rounded-full" />
                    <p className="mt-2 text-[14px] font-semibold">{person.name}</p>
                    <p className="text-[12px] text-mute">{person.role}</p>
                    <div className="mt-1">
                      <Rating value={person.rating} />
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="mt-8 text-[18px] font-semibold">Reviews</h3>
              <div className="mt-3 grid gap-3">
                {salon.reviews.map((review) => (
                  <figure key={review.id} className="rounded-[20px] bg-paper p-4">
                    <div className="flex items-center justify-between gap-3">
                      <figcaption className="text-[14px] font-semibold">{review.author}</figcaption>
                      <Rating value={review.rating} />
                    </div>
                    <blockquote className="mt-2 text-[14px] leading-relaxed text-ink">{review.text}</blockquote>
                  </figure>
                ))}
              </div>
            </>
          ) : null}
        </div>

        {salon ? (
          <section className="mt-8 lg:mt-0">
            <h3 className="text-[18px] font-semibold">Services</h3>
            <div role="radiogroup" aria-label="Services" className="mt-3 grid gap-3">
              {salon.services.map((service) => {
                const active = service.id === selected?.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setServiceId(service.id)}
                    className={`rounded-[20px] p-4 text-left ${active ? "bg-copper-soft" : "bg-paper ring-1 ring-line"}`}
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span className="text-[16px] font-semibold">{service.name}</span>
                      <span className="nums text-[15px] font-semibold text-copper-ink">{inr(service.priceInr)}</span>
                    </span>
                    <span className="mt-1 block text-[13px] text-mute">{service.durationMin} min</span>
                    <span className="mt-2 block text-[14px] leading-relaxed text-ink">{service.detail}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>

      {salon && selected ? (
        <ActionBar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] text-mute">{selected.name}</p>
            <p className="nums text-[16px] font-semibold text-copper-ink">{inr(selected.priceInr)}</p>
          </div>
          <Button
            className="min-w-36"
            onClick={() => {
              setDraft({
                salonId: salon.id,
                serviceId: selected.id,
                staffId: "first",
                date: null,
                slot: null,
              });
              navigate(`/book/${salon.id}/staff`);
            }}
          >
            Continue
          </Button>
        </ActionBar>
      ) : null}
    </main>
  );
}
