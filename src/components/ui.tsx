import { CaretLeft, Star } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { cx } from "../lib/format";

export function buttonClass(tone: "primary" | "secondary" | "quiet" = "primary", className?: string) {
  return cx(
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] disabled:active:scale-100",
    tone === "primary" && "bg-charcoal text-ivory disabled:bg-[#d5cec3] disabled:text-mute",
    tone === "secondary" && "bg-paper text-ink ring-1 ring-line disabled:text-mute",
    tone === "quiet" && "min-h-11 bg-transparent px-3 text-ink",
    className,
  );
}

export function Button({
  tone = "primary",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "secondary" | "quiet" }) {
  return <button type={type} className={buttonClass(tone, className)} {...props} />;
}

export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-ink">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <span className="mt-2 block text-[13px] leading-relaxed text-copper-ink" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-2 block text-[13px] leading-relaxed text-mute">{hint}</span>
      ) : null}
    </div>
  );
}

export const fieldClass =
  "min-h-12 w-full rounded-2xl bg-ivory-deep px-4 text-[16px] text-ink outline-none placeholder:text-mute";

export function Photo({
  src,
  alt,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <img
      src={src}
      alt={alt}
      className={cx("bg-charcoal-soft object-cover", className)}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

export function Rating({ value, count }: { value: number; count?: number }) {
  if (count === 0) {
    return <span className="text-[13px] font-medium text-mute">New</span>;
  }
  return (
    <span
      className="inline-flex items-center gap-1 text-[13px] font-medium text-ink"
      aria-label={`${value.toFixed(1)} out of 5${count != null ? `, ${count} reviews` : ""}`}
    >
      <Star weight="fill" size={14} className="text-copper" aria-hidden="true" />
      <span className="nums">{value.toFixed(1)}</span>
      {count != null ? <span className="font-normal text-mute">({count})</span> : null}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-2xl bg-ivory-deep motion-reduce:animate-none", className)} />;
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[20px] bg-paper px-5 py-10 text-center shadow-[0_10px_30px_rgba(36,31,27,0.05)]">
      <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-[32ch] text-[14px] leading-relaxed text-mute">{body}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ScreenHeader({
  title,
  fallback = "/",
  action,
}: {
  title: string;
  fallback?: string;
  action?: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 bg-ivory/95 px-3 py-2 backdrop-blur-md">
      <button
        type="button"
        aria-label="Back"
        className="grid h-11 w-11 place-items-center rounded-full text-ink"
        onClick={() => {
          if (window.history.length > 1) navigate(-1);
          else navigate(fallback);
        }}
      >
        <CaretLeft size={20} />
      </button>
      <h1 className="flex-1 truncate text-center text-[16px] font-semibold tracking-[-0.02em]">{title}</h1>
      <div className="grid h-11 w-11 place-items-center">{action}</div>
    </header>
  );
}

export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px] border-t border-line bg-ivory/95 px-5 py-3 backdrop-blur-md lg:bottom-0 lg:max-w-[1120px]">
      <div className="mx-auto flex w-full max-w-[720px] items-center gap-4 pb-[env(safe-area-inset-bottom)]">
        {children}
      </div>
    </div>
  );
}

export function Sheet({
  open,
  title,
  onClose,
  children,
  showDone = true,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  showDone?: boolean;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40">
      <motion.button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-charcoal/40"
        onClick={onClose}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="absolute inset-x-0 bottom-0 mx-auto max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[28px] bg-paper px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-20px_50px_rgba(36,31,27,0.12)] lg:bottom-8 lg:rounded-[28px]"
        initial={reduce ? false : { y: 28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-[18px] font-semibold tracking-[-0.02em]">{title}</h2>
          {showDone ? (
            <button type="button" className="text-[13px] font-semibold text-copper-ink" onClick={onClose}>
              Done
            </button>
          ) : (
            <span className="w-10" />
          )}
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export function Chip({
  selected,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      className={cx(
        "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium",
        selected ? "bg-copper-soft text-copper-ink" : "bg-paper text-ink ring-1 ring-line",
      )}
      aria-pressed={selected}
      {...props}
    >
      {children}
    </button>
  );
}
