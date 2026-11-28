import { Drop, FlowerLotus, Package, PaintBrush, Scissors, UserFocus } from "@phosphor-icons/react";
import type { GenderFocus, ServiceCategory } from "../types";
import { Chip } from "./ui";

const categories: Array<{ id: ServiceCategory; label: string; icon: typeof Scissors }> = [
  { id: "cut", label: "Cuts", icon: Scissors },
  { id: "beard", label: "Beard", icon: UserFocus },
  { id: "colour", label: "Colour", icon: PaintBrush },
  { id: "facial", label: "Facials", icon: Drop },
  { id: "spa", label: "Spa", icon: FlowerLotus },
  { id: "package", label: "Packages", icon: Package },
];

const focuses: Array<{ id: "all" | GenderFocus; label: string }> = [
  { id: "all", label: "All" },
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "unisex", label: "Unisex" },
];

export function FocusChips({
  value,
  onChange,
}: {
  value: "all" | GenderFocus;
  onChange: (value: "all" | GenderFocus) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {focuses.map((item) => (
        <Chip key={item.id} selected={value === item.id} onClick={() => onChange(item.id)}>
          {item.label}
        </Chip>
      ))}
    </div>
  );
}

export function CategoryRail({
  value,
  onChange,
  includeAll = false,
}: {
  value: "all" | ServiceCategory;
  onChange: (value: "all" | ServiceCategory) => void;
  includeAll?: boolean;
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-1">
      {includeAll ? (
        <button
          type="button"
          onClick={() => onChange("all")}
          className={`grid h-[76px] w-[76px] shrink-0 place-items-center rounded-[20px] text-[12px] font-medium ${
            value === "all" ? "bg-charcoal text-ivory" : "bg-paper text-ink ring-1 ring-line"
          }`}
        >
          All
        </button>
      ) : null}
      {categories.map((item) => {
        const selected = value === item.id;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`grid h-[76px] w-[76px] shrink-0 place-items-center gap-1 rounded-[20px] text-[12px] font-medium ${
              selected ? "bg-charcoal text-ivory" : "bg-paper text-ink ring-1 ring-line"
            }`}
          >
            <Icon size={20} weight="regular" aria-hidden="true" />
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
