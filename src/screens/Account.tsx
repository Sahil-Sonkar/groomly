import { CaretRight, ChatCircle, EnvelopeSimple, Phone, SignOut } from "@phosphor-icons/react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LocationSheet } from "../components/LocationSheet";
import { Button, Field, ScreenHeader, fieldClass } from "../components/ui";
import { areas } from "../data/locations";
import { formatPhone, isUpiId } from "../lib/format";
import { isStudioPhone } from "../lib/studio";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { useAppStore } from "../store";

const faqs = [
  {
    q: "How do I cancel?",
    a: "Open the booking and cancel until 3 hours before the appointment. Inside that window the salon keeps the slot.",
  },
  {
    q: "Which salons can I book?",
    a: "Men's, women's, and unisex salons. A Men or Women filter also includes unisex rooms.",
  },
  {
    q: "Is online payment live?",
    a: "This demo confirms a booking without charging a real card or UPI account.",
  },
  {
    q: "Can I choose a stylist?",
    a: "Yes. You can also take the first available chair, which assigns the highest-rated stylist who is free.",
  },
  {
    q: "How are prices shown?",
    a: "The price on the service is the price you pay, taxes included.",
  },
  {
    q: "Which cities are covered?",
    a: "The sample list includes Mumbai, Bengaluru, New Delhi, and Hyderabad. Change location from Home or Profile.",
  },
];

export function ProfileScreen() {
  useDocumentTitle("Profile");
  const navigate = useNavigate();
  const session = useAppStore((state) => state.session);
  const profileName = useAppStore((state) => state.profileName);
  const setName = useAppStore((state) => state.setName);
  const upiId = useAppStore((state) => state.upiId);
  const setUpi = useAppStore((state) => state.setUpi);
  const logout = useAppStore((state) => state.logout);
  const locationId = useAppStore((state) => state.locationId);
  const origin = areas.find((area) => area.id === locationId) ?? areas[0];
  const [name, setNameValue] = useState(session?.name ?? profileName);
  const [upi, setUpiValue] = useState(upiId);
  const [message, setMessage] = useState("");
  const [upiError, setUpiError] = useState("");
  const [placeOpen, setPlaceOpen] = useState(false);

  function save(event: FormEvent) {
    event.preventDefault();
    const nextName = name.trim();
    if (nextName.length < 2) {
      setMessage("Enter your name.");
      return;
    }
    if (!isUpiId(upi)) {
      setUpiError("Enter a UPI ID such as name@okhdfcbank.");
      return;
    }
    setName(nextName);
    setUpi(upi.trim());
    setUpiError("");
    setMessage("Saved on this device.");
  }

  return (
    <main className="px-5 pt-6 pb-8 lg:px-10">
      <h1 className="text-[28px] font-semibold tracking-[-0.04em]">Profile</h1>
      <div className="mt-5 flex items-center gap-4">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-charcoal text-[18px] font-semibold text-ivory">
          {initials(name || "A")}
        </span>
        <div>
          <p className="text-[18px] font-semibold">{session?.name ?? profileName}</p>
          <p className="text-[14px] text-mute">+91 {formatPhone(session?.phone ?? "")}</p>
        </div>
      </div>

      <form onSubmit={save} className="mt-6 grid max-w-xl gap-4">
        <Field label="Name" error={message === "Enter your name." ? message : undefined}>
          <input className={fieldClass} autoComplete="name" value={name} onChange={(event) => setNameValue(event.target.value)} />
        </Field>
        <Field label="UPI ID" hint="Used to prefill the next booking." error={upiError}>
          <input className={fieldClass} autoComplete="off" value={upi} onChange={(event) => setUpiValue(event.target.value)} />
        </Field>
        <Button type="submit" className="w-full sm:w-auto">
          Save
        </Button>
        {message && message !== "Enter your name." ? <p className="text-[13px] text-mute">{message}</p> : null}
      </form>

      <div className="mt-8 grid max-w-xl gap-2">
        <button type="button" onClick={() => setPlaceOpen(true)} className="flex min-h-14 items-center justify-between rounded-[20px] bg-paper px-4 text-left">
          <span>
            <span className="block text-[12px] text-mute">Home area</span>
            <span className="text-[15px] font-medium">
              {origin.label}, {origin.city}
            </span>
          </span>
          <CaretRight size={16} aria-hidden="true" />
        </button>
        {isStudioPhone(session?.phone) ? (
          <Link to="/admin" className="flex min-h-14 items-center justify-between rounded-[20px] bg-paper px-4">
            <span>
              <span className="block text-[15px] font-medium">Studio desk</span>
              <span className="block text-[12px] text-mute">Add salons, barbers, and styles</span>
            </span>
            <CaretRight size={16} aria-hidden="true" />
          </Link>
        ) : null}
        <Link to="/support" className="flex min-h-14 items-center justify-between rounded-[20px] bg-paper px-4">
          <span className="text-[15px] font-medium">Support</span>
          <CaretRight size={16} aria-hidden="true" />
        </Link>
        <button
          type="button"
          className="flex min-h-14 items-center gap-2 rounded-[20px] bg-paper px-4 text-[15px] font-medium"
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
        >
          <SignOut size={18} aria-hidden="true" />
          Log out
        </button>
      </div>
      <LocationSheet open={placeOpen} onClose={() => setPlaceOpen(false)} />
    </main>
  );
}

export function SupportScreen() {
  useDocumentTitle("Support");
  const phone = useAppStore((state) => state.session?.phone);
  const [open, setOpen] = useState<number | null>(0);
  const [subject, setSubject] = useState("Appointment help");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (note.trim().length < 8) {
      setError("Add a few words about what you need.");
      setSent(false);
      return;
    }
    setError("");
    setSent(true);
    setNote("");
  }

  return (
    <main className="pb-10">
      <ScreenHeader title="Support" fallback="/profile" />
      <div className="px-5 lg:grid lg:grid-cols-2 lg:gap-10 lg:px-10">
        <section>
          <h2 className="text-[22px] font-semibold tracking-[-0.03em]">How can we help?</h2>
          <div className="mt-4 grid gap-2">
            <a href="tel:+912248901100" className="flex min-h-14 items-center gap-3 rounded-[20px] bg-paper px-4">
              <Phone size={18} aria-hidden="true" />
              <span>
                <span className="block text-[15px] font-medium">Call</span>
                <span className="text-[13px] text-mute">+91 22 4890 1100</span>
              </span>
            </a>
            <a href="mailto:care@groomly.in" className="flex min-h-14 items-center gap-3 rounded-[20px] bg-paper px-4">
              <EnvelopeSimple size={18} aria-hidden="true" />
              <span>
                <span className="block text-[15px] font-medium">Email</span>
                <span className="text-[13px] text-mute">care@groomly.in</span>
              </span>
            </a>
          </div>
          <div className="mt-6 grid gap-2">
            {faqs.map((item, index) => {
              const expanded = open === index;
              return (
                <div key={item.q} className="rounded-[20px] bg-paper px-4 py-3">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 py-1 text-left text-[15px] font-medium"
                    aria-expanded={expanded}
                    onClick={() => setOpen(expanded ? null : index)}
                  >
                    {item.q}
                    <CaretRight size={16} className={expanded ? "rotate-90" : ""} aria-hidden="true" />
                  </button>
                  {expanded ? <p className="pt-2 pb-1 text-[14px] leading-relaxed text-mute">{item.a}</p> : null}
                </div>
              );
            })}
          </div>
        </section>

        <form onSubmit={submit} className="mt-8 lg:mt-0">
          <h2 className="flex items-center gap-2 text-[18px] font-semibold">
            <ChatCircle size={18} aria-hidden="true" />
            Write to us
          </h2>
          <div className="mt-4 grid gap-4">
            <Field label="Subject">
              <input className={fieldClass} value={subject} onChange={(event) => setSubject(event.target.value)} />
            </Field>
            <Field
              label="Message"
              hint={phone ? `We reply on +91 ${formatPhone(phone)}.` : "We reply on the number you used to log in."}
              error={error}
            >
              <textarea
                className={`${fieldClass} min-h-32 py-3`}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </Field>
            <Button type="submit">Send message</Button>
            {sent ? <p className="text-[14px] text-ink">Message sent. We will reply on this number.</p> : null}
          </div>
        </form>
      </div>
    </main>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
