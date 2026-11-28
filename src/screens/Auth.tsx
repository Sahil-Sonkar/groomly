import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { covers } from "../data/media";
import { digitsOnly, formatPhone, isIndianMobile } from "../lib/format";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { api, demoOtp } from "../services";
import { useAppStore } from "../store";
import { Button, Field, Photo, fieldClass } from "../components/ui";

const SPLASH = "groomly-splash";
const NEXT = "groomly-next";

function destination(from?: string) {
  const saved = sessionStorage.getItem(NEXT);
  sessionStorage.removeItem(NEXT);
  if (from && from !== "/login" && from !== "/splash" && from !== "/otp") return from;
  if (saved && saved !== "/login" && saved !== "/splash" && saved !== "/otp") return saved;
  return "/";
}

export function Splash() {
  useDocumentTitle("Groomly");
  const navigate = useNavigate();
  const left = useRef(false);

  function go() {
    if (left.current) return;
    left.current = true;
    sessionStorage.setItem(SPLASH, "1");
    const next = destination();
    const authed = useAppStore.getState().session;
    navigate(authed ? next : "/login", {
      replace: true,
      state: authed ? undefined : { from: next },
    });
  }

  useEffect(() => {
    const timer = window.setTimeout(() => go(), 1700);
    return () => window.clearTimeout(timer);
    // Splash should advance once. `go` reads the latest session from the store.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-charcoal text-ivory">
      <div className="rise flex flex-1 flex-col justify-end px-7 pb-8">
        <p className="text-[15px] text-copper-bright">Salon booking</p>
        <h1 className="mt-3 text-[52px] leading-none font-medium tracking-[-0.045em]">Groomly</h1>
        <p className="mt-4 max-w-[18rem] text-[17px] leading-relaxed text-[#d9d2c6]">
          Book a chair at men's, women's, and unisex salons near you.
        </p>
        <button
          type="button"
          onClick={go}
          className="mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-ivory text-[15px] font-semibold text-charcoal"
        >
          Continue
        </button>
      </div>
      <div className="grid h-40 grid-cols-3 gap-1">
        <Photo src={covers.cut} alt="Barber cutting hair" className="h-full w-full" priority />
        <Photo src={covers.colour} alt="Colour appointment in a salon" className="h-full w-full" priority />
        <Photo src={covers.shop} alt="Barbershop interior" className="h-full w-full" priority />
      </div>
    </div>
  );
}

export function Login() {
  useDocumentTitle("Log in");
  const navigate = useNavigate();
  const location = useLocation();
  const session = useAppStore((state) => state.session);
  const setPendingPhone = useAppStore((state) => state.setPendingPhone);
  const [phone, setPhone] = useState("9820041837");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const from = (location.state as { from?: string } | null)?.from;

  useEffect(() => {
    if (session) navigate("/", { replace: true });
  }, [session, navigate]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isIndianMobile(phone)) {
      setError("Enter a 10-digit mobile number starting with 6, 7, 8, or 9.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api.requestOtp(phone);
      setPendingPhone(phone);
      navigate("/otp", { state: { from } });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not send the code.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-[440px] flex-col px-6 py-10">
      <p className="text-[15px] font-medium tracking-[-0.03em] text-ink">Groomly</p>
      <h1 className="mt-10 text-[32px] leading-tight font-semibold tracking-[-0.04em]">Your next appointment</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-mute">
        Enter the mobile number you use in India. We will text you a 6-digit code.
      </p>
      <form onSubmit={onSubmit} className="mt-8 grid gap-6">
        <Field label="Mobile number" hint="A code arrives by SMS in the live app." error={error}>
          <div className="flex overflow-hidden rounded-2xl bg-ivory-deep">
            <span className="grid min-h-12 place-items-center px-4 text-[16px] font-medium text-ink">+91</span>
            <input
              className="min-h-12 w-full bg-transparent pr-4 text-[16px] text-ink outline-none placeholder:text-mute"
              inputMode="numeric"
              autoComplete="tel"
              name="tel"
              aria-label="10-digit mobile number"
              value={formatPhone(phone)}
              onChange={(event) => {
                setPhone(digitsOnly(event.target.value, 10));
                setError("");
              }}
            />
          </div>
        </Field>
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Sending…" : "Send code"}
        </Button>
      </form>
      {demoOtp ? (
        <p className="mt-6 text-[13px] leading-relaxed text-mute">
          This demo accepts any valid number. The sample profile is Arjun Mehta, 98200 41837. The code is {demoOtp}.
        </p>
      ) : null}
    </main>
  );
}

export function Otp() {
  useDocumentTitle("Verify");
  const navigate = useNavigate();
  const location = useLocation();
  const pendingPhone = useAppStore((state) => state.pendingPhone);
  const session = useAppStore((state) => state.session);
  const storedName = useAppStore((state) => state.profileName);
  const setSession = useAppStore((state) => state.setSession);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(30);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const from = (location.state as { from?: string } | null)?.from;

  useEffect(() => {
    if (!pendingPhone && !session) navigate("/login", { replace: true });
  }, [pendingPhone, session, navigate]);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  function write(index: number, value: string) {
    const clean = digitsOnly(value, 1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    setError("");
    if (clean && index < 5) inputs.current[index + 1]?.focus();
  }

  function onPaste(text: string) {
    const clean = digitsOnly(text, 6).split("");
    if (clean.length === 0) return;
    const next = Array.from({ length: 6 }, (_, index) => clean[index] ?? "");
    setDigits(next);
    inputs.current[Math.min(clean.length, 5)]?.focus();
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const code = digits.join("");
    if (code.length < 6 || !pendingPhone) {
      setError("Enter the 6-digit code.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const profile = await api.verifyOtp(pendingPhone, code);
      setSession({ phone: profile.phone, name: storedName || profile.name });
      navigate(destination(from), { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not verify the code.");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (!pendingPhone || seconds > 0) return;
    await api.requestOtp(pendingPhone);
    setDigits(["", "", "", "", "", ""]);
    setSeconds(30);
    inputs.current[0]?.focus();
  }

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-[440px] flex-col px-6 py-10">
      <button type="button" className="w-fit text-[14px] font-medium text-mute" onClick={() => navigate("/login")}>
        Change number
      </button>
      <h1 className="mt-8 text-[32px] leading-tight font-semibold tracking-[-0.04em]">Enter the code</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-mute">
        Sent to +91 {pendingPhone ? formatPhone(pendingPhone) : ""}.
      </p>
      <form onSubmit={onSubmit} className="mt-8">
        <Field label="Verification code" error={error}>
          <div className="grid grid-cols-6 gap-2" onPaste={(event) => {
            event.preventDefault();
            onPaste(event.clipboardData.getData("text"));
          }}>
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(node) => {
                  inputs.current[index] = node;
                }}
                className={`${fieldClass} px-0 text-center text-[20px] font-semibold`}
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                aria-label={`Digit ${index + 1}`}
                value={digit}
                onChange={(event) => write(index, event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Backspace" && !digits[index] && index > 0) {
                    inputs.current[index - 1]?.focus();
                  }
                }}
              />
            ))}
          </div>
        </Field>
        <Button type="submit" disabled={busy} className="mt-6 w-full">
          {busy ? "Checking…" : "Verify"}
        </Button>
      </form>
      <button
        type="button"
        className="mt-5 text-[14px] font-medium text-ink disabled:text-mute"
        disabled={seconds > 0}
        onClick={() => void resend()}
      >
        {seconds > 0 ? `Resend code in ${seconds}s` : "Resend code"}
      </button>
      {demoOtp ? <p className="mt-4 text-[13px] text-mute">Demo code {demoOtp}.</p> : null}
    </main>
  );
}
