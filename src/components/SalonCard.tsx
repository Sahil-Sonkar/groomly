import { Heart } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { focusLabel, formatKm, inr } from "../lib/format";
import type { SalonSummary } from "../types";
import { Photo, Rating } from "./ui";

export function SalonCard({
  salon,
  saved,
  onToggle,
}: {
  salon: SalonSummary;
  saved: boolean;
  onToggle: () => void;
}) {
  return (
    <article className="relative overflow-hidden rounded-[20px] bg-paper shadow-[0_10px_30px_rgba(36,31,27,0.06)]">
      <button
        type="button"
        aria-label={saved ? `Remove ${salon.name} from favourites` : `Save ${salon.name}`}
        aria-pressed={saved}
        onClick={onToggle}
        className="absolute top-3 right-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-paper text-ink"
      >
        <Heart size={18} weight={saved ? "fill" : "regular"} className={saved ? "text-copper" : ""} />
      </button>
      <Link to={`/salon/${salon.id}`} className="block">
        <div className="aspect-[16/10] overflow-hidden">
          <Photo src={salon.cover} alt={`${salon.name} in ${salon.area}`} className="h-full w-full" />
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between gap-3 text-[12px] text-mute">
            <span>
              {focusLabel(salon.focus)} · {salon.area}
            </span>
            <span className={salon.openNow ? "font-medium text-copper-ink" : ""}>
              {salon.openNow ? "Open" : "Closed"}
            </span>
          </div>
          <h3 className="mt-1 text-[18px] font-semibold tracking-[-0.02em] text-ink">{salon.name}</h3>
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-mute">{salon.tagline}</p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <Rating value={salon.rating} count={salon.reviewCount} />
            <span className="text-right text-[13px] text-mute">
              <span className="block font-semibold text-copper-ink">{inr(salon.priceFrom)}</span>
              <span className="nums">{formatKm(salon.distanceKm)}</span>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
