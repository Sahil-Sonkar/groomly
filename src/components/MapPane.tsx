import { divIcon, type LatLngBoundsExpression } from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Link } from "react-router-dom";
import { formatKm, inr } from "../lib/format";
import type { GeoPoint, SalonSummary } from "../types";
import "leaflet/dist/leaflet.css";

const salonIcon = divIcon({
  className: "groomly-pin",
  html: "<span></span>",
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const activeIcon = divIcon({
  className: "groomly-pin is-active",
  html: "<span></span>",
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const youIcon = divIcon({
  className: "groomly-you",
  html: "<span></span>",
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

function FitBounds({ points, origin }: { points: [number, number][]; origin: GeoPoint }) {
  const map = useMap();
  const key = points.map((point) => point.join(",")).join("|");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
      if (points.length === 0) {
        map.setView([origin.lat, origin.lng], 13);
        return;
      }
      if (points.length === 1) {
        map.setView(points[0] ?? [origin.lat, origin.lng], 14);
        return;
      }
      map.fitBounds(points as LatLngBoundsExpression, { padding: [36, 36], maxZoom: 14 });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [map, key, origin.lat, origin.lng, points]);

  return null;
}

export function MapPane({
  salons,
  origin,
  activeId,
  onSelect,
}: {
  salons: SalonSummary[];
  origin: GeoPoint;
  activeId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const points = useMemo(() => salons.map((salon) => [salon.lat, salon.lng] as [number, number]), [salons]);

  return (
    <div className="groomly-map h-full min-h-[320px]">
      <MapContainer
        center={[origin.lat, origin.lng]}
        zoom={13}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={points} origin={origin} />
        <Marker position={[origin.lat, origin.lng]} icon={youIcon} title="You are here" />
        {salons.map((salon) => (
          <Marker
            key={salon.id}
            position={[salon.lat, salon.lng]}
            icon={salon.id === activeId ? activeIcon : salonIcon}
            eventHandlers={{ click: () => onSelect?.(salon.id) }}
          >
            <Popup>
              <p className="text-[14px] font-semibold text-ink">{salon.name}</p>
              <p className="mt-1 text-[12px] text-mute">
                {salon.area}, {formatKm(salon.distanceKm)}
              </p>
              <p className="mt-1 text-[13px] font-semibold text-copper-ink">From {inr(salon.priceFrom)}</p>
              <Link to={`/salon/${salon.id}`} className="mt-2 inline-block text-[13px] font-semibold text-ink">
                View salon
              </Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
