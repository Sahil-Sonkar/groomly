import { useEffect, useState } from "react";
import { areas, cities } from "../data/locations";
import { useAppStore } from "../store";
import { Chip, Sheet } from "./ui";

export function LocationSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const locationId = useAppStore((state) => state.locationId);
  const setLocation = useAppStore((state) => state.setLocation);
  const current = areas.find((area) => area.id === locationId) ?? areas[0];
  const [city, setCity] = useState(current.city);

  useEffect(() => {
    if (open) setCity(current.city);
  }, [open, current.city]);

  return (
    <Sheet open={open} title="Your location" onClose={onClose}>
      <div className="flex gap-2 overflow-x-auto pb-4">
        {cities.map((item) => (
          <Chip key={item} selected={city === item} onClick={() => setCity(item)}>
            {item}
          </Chip>
        ))}
      </div>
      <div className="grid gap-2">
        {areas
          .filter((area) => area.city === city)
          .map((area) => {
            const selected = area.id === locationId;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => {
                  setLocation(area.id);
                  onClose();
                }}
                className={`flex min-h-12 items-center justify-between rounded-2xl px-4 text-left text-[15px] ${
                  selected ? "bg-copper-soft font-semibold text-copper-ink" : "bg-ivory text-ink"
                }`}
              >
                {area.label}
                {selected ? <span className="text-[12px]">Selected</span> : null}
              </button>
            );
          })}
      </div>
    </Sheet>
  );
}
