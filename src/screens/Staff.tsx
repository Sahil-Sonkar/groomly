import { Users } from "@phosphor-icons/react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { ActionBar, Button, Photo, Rating, ScreenHeader } from "../components/ui";
import { useSalon } from "../hooks/useSalons";
import { inr } from "../lib/format";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { useAppStore } from "../store";

export function StaffScreen() {
  useDocumentTitle("Stylist");
  const { salonId } = useParams();
  const navigate = useNavigate();
  const draft = useAppStore((state) => state.draft);
  const patchDraft = useAppStore((state) => state.patchDraft);
  const { data: salon } = useSalon(salonId);
  const service = salon?.services.find((item) => item.id === draft?.serviceId);

  if (!draft || draft.salonId !== salonId || !draft.serviceId) {
    return <Navigate to={salonId ? `/salon/${salonId}` : "/explore"} replace />;
  }

  return (
    <main className="pb-28">
      <ScreenHeader title="Stylist" fallback={salonId ? `/salon/${salonId}` : "/explore"} />
      <div className="px-5 lg:px-10">
        <p className="text-[14px] text-mute">{service ? `${service.name} · ${service.durationMin} min · ${inr(service.priceInr)}` : "Loading the service"}</p>
        <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em]">Who should take this?</h2>
        <div className="mt-5 grid gap-3 lg:grid-cols-2">
          <StaffChoice
            selected={draft.staffId === "first"}
            title="First available"
            body="The highest-rated stylist who is free at your time."
            onClick={() => patchDraft({ staffId: "first" })}
            icon
          />
          {salon?.staff.map((person) => (
            <button
              key={person.id}
              type="button"
              onClick={() => patchDraft({ staffId: person.id })}
              className={`flex items-center gap-3 rounded-[20px] p-3 text-left ${
                draft.staffId === person.id ? "bg-copper-soft" : "bg-paper ring-1 ring-line"
              }`}
            >
              <Photo src={person.photo} alt="" className="h-14 w-14 rounded-full" />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">{person.name}</span>
                <span className="mt-0.5 block text-[13px] text-mute">
                  {person.role} · {person.years} yrs
                </span>
                <span className="mt-1 block text-[13px] text-mute">{person.specialties.join(", ")}</span>
              </span>
              <Rating value={person.rating} />
            </button>
          ))}
        </div>
      </div>
      <ActionBar>
        <Button className="w-full" onClick={() => navigate(`/book/${salonId}/time`)} disabled={!salon}>
          Continue
        </Button>
      </ActionBar>
    </main>
  );
}

function StaffChoice({
  selected,
  title,
  body,
  onClick,
  icon,
}: {
  selected: boolean;
  title: string;
  body: string;
  onClick: () => void;
  icon?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 rounded-[20px] p-3 text-left ${selected ? "bg-copper-soft" : "bg-paper ring-1 ring-line"}`}
    >
      {icon ? (
        <span className="grid h-14 w-14 place-items-center rounded-full bg-ivory text-ink">
          <Users size={22} aria-hidden="true" />
        </span>
      ) : null}
      <span>
        <span className="block text-[15px] font-semibold">{title}</span>
        <span className="mt-1 block text-[13px] leading-relaxed text-mute">{body}</span>
      </span>
    </button>
  );
}
