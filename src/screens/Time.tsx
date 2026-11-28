import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useMemo, useState } from "react";
import { ActionBar, Button, EmptyState, ScreenHeader, Skeleton } from "../components/ui";
import { useSalon, useSlots } from "../hooks/useSalons";
import { addDays, formatSlot, formatWeekday, parseIsoDate, toIsoDate, toMinutes } from "../lib/format";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { useAppStore } from "../store";

export function TimeScreen() {
  useDocumentTitle("Time");
  const { salonId } = useParams();
  const navigate = useNavigate();
  const draft = useAppStore((state) => state.draft);
  const patchDraft = useAppStore((state) => state.patchDraft);
  const { data: salon } = useSalon(salonId);
  const days = useMemo(() => Array.from({ length: 10 }, (_, index) => toIsoDate(addDays(new Date(), index))), []);
  const [date, setDate] = useState(draft?.date ?? days[0] ?? toIsoDate(new Date()));
  const service = salon?.services.find((item) => item.id === draft?.serviceId);
  const closed = salon ? salon.hours.closedWeekdays.includes(parseIsoDate(date).getDay()) : false;

  const slots = useSlots(
    draft && salonId && draft.serviceId
      ? { salonId, serviceId: draft.serviceId, staffId: draft.staffId, date }
      : null,
  );

  if (!draft || draft.salonId !== salonId) {
    return <Navigate to={salonId ? `/salon/${salonId}` : "/explore"} replace />;
  }

  const groups = groupSlots(slots.data);

  return (
    <main className="pb-28">
      <ScreenHeader title="Date and time" fallback={`/book/${salonId}/staff`} />
      <div className="px-5 lg:px-10">
        <p className="text-[14px] text-mute">{service ? service.name : salon?.name}</p>
        <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em]">When works?</h2>
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {days.map((day) => {
            const selected = day === date;
            const weekday = day === days[0] ? "Today" : formatWeekday(day);
            const dayNum = Number(day.slice(-2));
            const shut = salon?.hours.closedWeekdays.includes(parseIsoDate(day).getDay());
            return (
              <button
                key={day}
                type="button"
                onClick={() => {
                  setDate(day);
                  patchDraft({ date: day, slot: null });
                }}
                className={`grid h-[72px] w-16 shrink-0 place-items-center rounded-2xl ${
                  selected ? "bg-charcoal text-ivory" : "bg-paper text-ink ring-1 ring-line"
                } ${shut ? "opacity-50" : ""}`}
              >
                <span className="text-[11px]">{weekday}</span>
                <span className="text-[16px] font-semibold">{dayNum}</span>
              </button>
            );
          })}
        </div>

        {closed ? (
          <p className="mt-6 text-[15px] text-mute">The salon is closed on this day. Pick another date.</p>
        ) : null}

        {slots.status === "loading" && !closed ? (
          <div className="mt-6 grid grid-cols-3 gap-2">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        ) : null}
        {slots.status === "error" ? (
          <div className="mt-6">
            <EmptyState title="Times did not load" body={slots.error ?? "Try again."} action={<Button onClick={slots.retry}>Try again</Button>} />
          </div>
        ) : null}
        {slots.status === "ready" && !closed && slots.data.every((slot) => !slot.available) ? (
          <p className="mt-6 text-[15px] text-mute">No chairs left on this day. Try the next date.</p>
        ) : null}
        {slots.status === "ready" && !closed
          ? (["Morning", "Afternoon", "Evening"] as const).map((label) => {
              const items = groups[label];
              if (items.length === 0) return null;
              return (
                <section key={label} className="mt-6">
                  <h3 className="text-[14px] font-semibold">{label}</h3>
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                    {items.map((slot) => {
                      const selected = draft.slot === slot.start && draft.date === date;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => patchDraft({ date, slot: slot.start })}
                          className={`min-h-11 rounded-full text-[13px] font-medium ${
                            selected
                              ? "bg-charcoal text-ivory"
                              : slot.available
                                ? "bg-paper text-ink ring-1 ring-line"
                                : "bg-ivory-deep text-mute"
                          }`}
                        >
                          {formatSlot(slot.start)}
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })
          : null}
      </div>
      <ActionBar>
        <Button
          className="w-full"
          disabled={!draft.slot || draft.date !== date}
          onClick={() => navigate("/book/pay")}
        >
          Continue
        </Button>
      </ActionBar>
    </main>
  );
}

function groupSlots(slots: Array<{ id: string; start: string; available: boolean }>) {
  const groups = {
    Morning: [] as typeof slots,
    Afternoon: [] as typeof slots,
    Evening: [] as typeof slots,
  };
  for (const slot of slots) {
    const mins = toMinutes(slot.start);
    if (mins < 12 * 60) groups.Morning.push(slot);
    else if (mins < 17 * 60) groups.Afternoon.push(slot);
    else groups.Evening.push(slot);
  }
  return groups;
}
