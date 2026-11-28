import { CheckCircle } from "@phosphor-icons/react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { buttonClass } from "../components/ui";
import { formatDate, formatSlot, inr, paymentLabel } from "../lib/format";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { useAppStore } from "../store";

export function BookedScreen() {
  useDocumentTitle("Booked");
  const { id } = useParams();
  const booking = useAppStore((state) => state.bookings.find((item) => item.id === id));
  const setDraft = useAppStore((state) => state.setDraft);

  useEffect(() => {
    setDraft(null);
  }, [setDraft]);

  if (!booking) {
    return (
      <main className="px-5 py-16">
        <h1 className="text-[28px] font-semibold">Booking not on this device</h1>
        <Link to="/bookings" className={buttonClass("primary", "mt-6")}>
          View bookings
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col justify-center px-6 py-10">
      <CheckCircle size={42} weight="fill" className="text-copper" aria-hidden="true" />
      <p className="mt-5 text-[13px] font-medium text-mute">Booking {booking.id}</p>
      <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.04em]">You are booked</h1>
      <p className="mt-3 text-[16px] leading-relaxed text-ink">
        {booking.serviceName} with {booking.staffName} at {booking.salonName}.
      </p>
      <p className="mt-2 text-[15px] text-mute">
        {formatDate(booking.date)}, {formatSlot(booking.slot)} · {inr(booking.priceInr)} · {paymentLabel(booking.paymentMethod)}
      </p>
      <p className="mt-2 text-[14px] leading-relaxed text-mute">{booking.address}</p>
      <div className="mt-8 grid gap-3">
        <Link to={`/bookings/${booking.id}`} className={buttonClass("primary", "w-full")}>
          View booking
        </Link>
        <Link to="/" className={buttonClass("secondary", "w-full")}>
          Home
        </Link>
      </div>
    </main>
  );
}
