import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ActionBar, Button, buttonClass, EmptyState, ScreenHeader, Sheet } from "../components/ui";
import { canCancel, formatDate, formatSlot, inr, paymentLabel, statusLabel } from "../lib/format";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { api } from "../services";
import { useAppStore } from "../store";
import type { Booking } from "../types";

export function BookingsScreen() {
  useDocumentTitle("Bookings");
  const bookings = useAppStore((state) => state.bookings);
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const upcoming = bookings
    .filter((booking) => booking.status === "upcoming")
    .sort((a, b) => `${a.date}${a.slot}`.localeCompare(`${b.date}${b.slot}`));
  const past = bookings
    .filter((booking) => booking.status !== "upcoming")
    .sort((a, b) => `${b.date}${b.slot}`.localeCompare(`${a.date}${a.slot}`));
  const rows = tab === "upcoming" ? upcoming : past;

  return (
    <main className="px-5 pt-6 lg:px-10">
      <h1 className="text-[28px] font-semibold tracking-[-0.04em]">Bookings</h1>
      <div className="mt-4 grid grid-cols-2 rounded-full bg-ivory-deep p-1">
        <button
          type="button"
          className={`min-h-10 rounded-full text-[14px] font-semibold ${tab === "upcoming" ? "bg-paper text-ink" : "text-mute"}`}
          onClick={() => setTab("upcoming")}
        >
          Upcoming
        </button>
        <button
          type="button"
          className={`min-h-10 rounded-full text-[14px] font-semibold ${tab === "past" ? "bg-paper text-ink" : "text-mute"}`}
          onClick={() => setTab("past")}
        >
          Past
        </button>
      </div>
      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {rows.length === 0 ? (
          <div className="lg:col-span-2">
            <EmptyState
              title={tab === "upcoming" ? "No upcoming appointments" : "No past appointments"}
              body={tab === "upcoming" ? "When you book a chair, it will show up here." : "Completed and cancelled visits land here."}
              action={
                tab === "upcoming" ? (
                  <Link to="/explore" className={buttonClass()}>
                    Find a salon
                  </Link>
                ) : undefined
              }
            />
          </div>
        ) : (
          rows.map((booking) => <BookingRow key={booking.id} booking={booking} />)
        )}
      </div>
    </main>
  );
}

function BookingRow({ booking }: { booking: Booking }) {
  return (
    <Link to={`/bookings/${booking.id}`} className="block rounded-[20px] bg-paper p-4 shadow-[0_10px_30px_rgba(36,31,27,0.05)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] font-medium text-copper-ink">{statusLabel(booking.status)}</p>
        <p className="nums text-[13px] text-mute">{booking.id}</p>
      </div>
      <h2 className="mt-2 text-[18px] font-semibold">{booking.salonName}</h2>
      <p className="mt-1 text-[14px] text-ink">
        {booking.serviceName} with {booking.staffName}
      </p>
      <p className="mt-2 text-[14px] text-mute">
        {formatDate(booking.date)}, {formatSlot(booking.slot)}
      </p>
      <p className="mt-1 text-[14px] font-semibold text-copper-ink">{inr(booking.priceInr)}</p>
    </Link>
  );
}

export function BookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const booking = useAppStore((state) => state.bookings.find((item) => item.id === id));
  const markCancelled = useAppStore((state) => state.markCancelled);
  const setDraft = useAppStore((state) => state.setDraft);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useDocumentTitle(booking?.salonName ?? "Booking");

  if (!booking) {
    return (
      <main>
        <ScreenHeader title="Booking" />
        <div className="px-5">
          <EmptyState title="Booking not found" body="It is not saved on this device." />
        </div>
      </main>
    );
  }

  const allowed = booking.status === "upcoming" && canCancel(booking.date, booking.slot);

  async function cancel() {
    if (!booking) return;
    setBusy(true);
    setError("");
    try {
      await api.cancelBooking(booking.id);
      markCancelled(booking.id);
      setOpen(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not cancel.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="pb-28">
      <ScreenHeader title="Booking" fallback="/bookings" />
      <div className="px-5 lg:px-10">
        <p className="text-[13px] font-medium text-copper-ink">{statusLabel(booking.status)}</p>
        <h2 className="mt-2 text-[28px] font-semibold tracking-[-0.03em]">{booking.salonName}</h2>
        <p className="mt-2 text-[15px] text-ink">
          {booking.serviceName} with {booking.staffName}
        </p>
        <p className="mt-2 text-[15px] text-mute">
          {formatDate(booking.date)}, {formatSlot(booking.slot)}
        </p>
        <p className="mt-4 text-[14px] leading-relaxed text-ink">{booking.address}</p>
        <p className="mt-1 text-[14px] text-mute">
          {booking.area}, {booking.city}
        </p>
        <dl className="mt-6 grid gap-3 rounded-[20px] bg-paper p-4 text-[14px]">
          <div className="flex justify-between gap-4">
            <dt className="text-mute">Total</dt>
            <dd className="font-semibold text-copper-ink">{inr(booking.priceInr)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mute">Payment</dt>
            <dd>{paymentLabel(booking.paymentMethod)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mute">Reference</dt>
            <dd className="nums">{booking.id}</dd>
          </div>
        </dl>
        {booking.status === "upcoming" && !allowed ? (
          <p className="mt-4 text-[14px] leading-relaxed text-mute">
            This appointment is inside the 3-hour window, so it can no longer be cancelled here.
          </p>
        ) : null}
        {error ? <p className="mt-3 text-[14px] text-copper-ink">{error}</p> : null}
      </div>
      <ActionBar>
        <Button
          tone="secondary"
          className="flex-1"
          onClick={() => {
            setDraft({
              salonId: booking.salonId,
              serviceId: booking.serviceId,
              staffId: booking.staffId,
              date: null,
              slot: null,
            });
            navigate(`/book/${booking.salonId}/staff`);
          }}
        >
          Book again
        </Button>
        {booking.status === "upcoming" ? (
          <Button className="flex-1" disabled={!allowed} onClick={() => setOpen(true)}>
            Cancel
          </Button>
        ) : null}
      </ActionBar>
      <Sheet open={open} title="Cancel this appointment?" showDone={false} onClose={() => setOpen(false)}>
        <p className="text-[14px] leading-relaxed text-mute">
          {booking.salonName} on {formatDate(booking.date)} at {formatSlot(booking.slot)} will be released.
        </p>
        <div className="mt-5 grid gap-2">
          <Button tone="secondary" onClick={() => setOpen(false)}>
            Keep it
          </Button>
          <Button disabled={busy} onClick={() => void cancel()}>
            {busy ? "Cancelling…" : "Cancel appointment"}
          </Button>
        </div>
      </Sheet>
    </main>
  );
}
