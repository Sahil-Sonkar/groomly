import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ActionBar, Button, Field, ScreenHeader, fieldClass } from "../components/ui";
import { useSalon } from "../hooks/useSalons";
import {
  expiryIsValid,
  formatCard,
  formatDate,
  formatExpiry,
  formatSlot,
  inr,
  isUpiId,
  luhn,
  paymentLabel,
} from "../lib/format";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { api } from "../services";
import { useAppStore } from "../store";
import type { PaymentMethod } from "../types";

export function PayScreen() {
  useDocumentTitle("Payment");
  const navigate = useNavigate();
  const draft = useAppStore((state) => state.draft);
  const upiId = useAppStore((state) => state.upiId);
  const setUpi = useAppStore((state) => state.setUpi);
  const addBooking = useAppStore((state) => state.addBooking);
  const { data: salon } = useSalon(draft?.salonId);
  const service = salon?.services.find((item) => item.id === draft?.serviceId);
  const staff = salon?.staff.find((person) => person.id === draft?.staffId);
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [upi, setUpiValue] = useState(upiId);
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [holder, setHolder] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!draft?.date || !draft.slot || !draft.serviceId) {
    return <Navigate to={draft?.salonId ? `/salon/${draft.salonId}` : "/"} replace />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!draft?.date || !draft.slot) return;
    const problem = validationMessage(method, { upi, card, expiry, cvv, holder });
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const booking = await api.createBooking({
        salonId: draft.salonId,
        serviceId: draft.serviceId,
        staffId: draft.staffId,
        date: draft.date,
        slot: draft.slot,
        paymentMethod: method,
      });
      if (method === "upi") setUpi(upi.trim());
      addBooking(booking);
      navigate(`/booked/${booking.id}`, { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The booking could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="pb-28">
      <ScreenHeader title="Review and pay" fallback={draft.salonId ? `/book/${draft.salonId}/time` : "/"} />
      <form id="pay-form" onSubmit={onSubmit} className="px-5 lg:grid lg:grid-cols-2 lg:gap-10 lg:px-10">
        <section className="rounded-[20px] bg-paper p-4">
          <h2 className="text-[18px] font-semibold">{salon?.name ?? "Salon"}</h2>
          <dl className="mt-3 grid gap-2 text-[14px]">
            <Row label="Service" value={service?.name ?? "Service"} />
            <Row label="Stylist" value={draft.staffId === "first" ? "First available" : (staff?.name ?? "Stylist")} />
            <Row label="When" value={`${formatDate(draft.date)}, ${formatSlot(draft.slot)}`} />
            <Row label="Total" value={service ? inr(service.priceInr) : ""} />
          </dl>
          <p className="mt-3 text-[13px] leading-relaxed text-mute">Price includes taxes. This demo confirms the booking and does not charge a real card or UPI account.</p>
        </section>

        <section className="mt-6 lg:mt-0">
          <h2 className="text-[16px] font-semibold">Pay with</h2>
          <div className="mt-3 grid gap-2">
            {(["upi", "card", "salon"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setMethod(item);
                  setError("");
                }}
                className={`min-h-12 rounded-2xl px-4 text-left text-[15px] font-medium ${
                  method === item ? "bg-copper-soft text-copper-ink" : "bg-paper text-ink ring-1 ring-line"
                }`}
                aria-pressed={method === item}
              >
                {paymentLabel(item)}
              </button>
            ))}
          </div>

          {method === "upi" ? (
            <div className="mt-4">
              <Field label="UPI ID" hint="For example name@okhdfcbank" error={error}>
                <input
                  className={fieldClass}
                  autoComplete="off"
                  value={upi}
                  onChange={(event) => setUpiValue(event.target.value.trimStart())}
                />
              </Field>
            </div>
          ) : null}

          {method === "card" ? (
            <div className="mt-4 grid gap-4">
              <Field label="Name on card">
                <input className={fieldClass} autoComplete="cc-name" value={holder} onChange={(event) => setHolder(event.target.value)} />
              </Field>
              <Field label="Card number" hint="Demo card 4242 4242 4242 4242">
                <input
                  className={fieldClass}
                  inputMode="numeric"
                  autoComplete="cc-number"
                  value={formatCard(card)}
                  onChange={(event) => setCard(event.target.value.replace(/\D/g, "").slice(0, 16))}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Expiry">
                  <input
                    className={fieldClass}
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(event) => setExpiry(formatExpiry(event.target.value))}
                  />
                </Field>
                <Field label="CVV">
                  <input
                    className={fieldClass}
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    value={cvv}
                    onChange={(event) => setCvv(event.target.value.replace(/\D/g, "").slice(0, 3))}
                  />
                </Field>
              </div>
              {error ? <p className="text-[13px] text-copper-ink">{error}</p> : null}
            </div>
          ) : null}

          {method === "salon" ? (
            <p className="mt-4 text-[14px] leading-relaxed text-mute">
              Pay the salon when you arrive. The price on this screen is the price they should charge.
              {error ? <span className="mt-2 block text-copper-ink">{error}</span> : null}
            </p>
          ) : null}
        </section>
      </form>
      <ActionBar>
        <Button type="submit" form="pay-form" className="w-full" disabled={busy}>
          {busy ? "Booking…" : "Confirm booking"}
        </Button>
      </ActionBar>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-mute">{label}</dt>
      <dd className="text-right font-medium text-ink">{value}</dd>
    </div>
  );
}

function validationMessage(
  method: PaymentMethod,
  fields: { upi: string; card: string; expiry: string; cvv: string; holder: string },
) {
  if (method === "upi" && !isUpiId(fields.upi)) return "Enter a UPI ID such as name@okhdfcbank.";
  if (method === "card") {
    if (fields.holder.trim().length < 2) return "Enter the name on the card.";
    if (!luhn(fields.card) || fields.card.length < 16) return "Enter a 16-digit card number.";
    if (!expiryIsValid(fields.expiry)) return "Enter a future expiry as MM/YY.";
    if (!/^\d{3}$/.test(fields.cvv)) return "Enter the 3-digit CVV.";
  }
  return "";
}
