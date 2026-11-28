import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, EmptyState, Field, ScreenHeader, Sheet, Skeleton, buttonClass, fieldClass } from "../components/ui";
import { areas, cities } from "../data/locations";
import { focusLabel, inr } from "../lib/format";
import {
  amenityOptions,
  salonFieldErrors,
  serviceFieldErrors,
  staffFieldErrors,
  staffRoles,
  styleCategories,
  weekdays,
} from "../lib/studio";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { api } from "../services";
import { useAppStore } from "../store";
import type { CreateSalonInput, GenderFocus, Salon, ServiceCategory } from "../types";

const focusOptions: Array<{ id: GenderFocus; label: string }> = [
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "unisex", label: "Unisex" },
];

function messageOf(reason: unknown) {
  return reason instanceof Error ? reason.message : "Something went wrong. Try again.";
}

function placeOf(areaId: string) {
  return areas.find((area) => area.id === areaId);
}

export function AdminScreen() {
  useDocumentTitle("Studio desk");
  const edits = useAppStore((state) => state.edits);
  const [salons, setSalons] = useState<Salon[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let live = true;
    api
      .listManagedSalons()
      .then((rows) => {
        if (!live) return;
        setSalons(rows);
        setStatus("ready");
      })
      .catch((reason: unknown) => {
        if (!live) return;
        setError(messageOf(reason));
        setStatus("error");
      });
    return () => {
      live = false;
    };
  }, [edits]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return salons.filter((salon) => {
      if (!needle) return true;
      const place = placeOf(salon.areaId);
      return `${salon.name} ${place?.label ?? ""} ${place?.city ?? ""}`.toLowerCase().includes(needle);
    });
  }, [query, salons]);

  return (
    <main className="pb-10">
      <ScreenHeader title="Studio desk" fallback="/profile" />
      <div className="px-5 lg:px-10">
        <p className="text-[14px] leading-relaxed text-mute">
          Add a salon, then its barbers and styles. Guests see it in Explore once both are in place. Changes stay on this device.
        </p>
        <Link to="/admin/new" className={buttonClass("primary", "mt-4")}>
          Add salon
        </Link>
        <label className="mt-5 flex min-h-12 items-center rounded-2xl bg-ivory-deep px-4">
          <span className="sr-only">Search salons</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by salon or area"
            className="w-full bg-transparent py-3 text-[16px] outline-none placeholder:text-mute"
          />
        </label>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {status === "loading" ? (
            <>
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </>
          ) : null}
          {status === "error" ? <EmptyState title="The desk did not load" body={error} /> : null}
          {status === "ready" && visible.length === 0 ? (
            <EmptyState title="No salons match" body="Try another name, or add a new salon." />
          ) : null}
          {status === "ready"
            ? visible.map((salon) => {
                const place = placeOf(salon.areaId);
                const ready = salon.services.length > 0 && salon.staff.length > 0;
                const owned = edits.created.some((item) => item.id === salon.id);
                return (
                  <Link
                    key={salon.id}
                    to={`/admin/${salon.id}`}
                    className="rounded-[20px] bg-paper px-4 py-4 shadow-[0_10px_30px_rgba(36,31,27,0.05)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-[16px] font-semibold tracking-[-0.02em]">{salon.name}</h2>
                        <p className="mt-1 text-[13px] text-mute">
                          {focusLabel(salon.focus)} · {place?.label}, {place?.city}
                        </p>
                      </div>
                      {owned ? <span className="rounded-full bg-copper-soft px-2.5 py-1 text-[12px] font-medium text-copper-ink">Added</span> : null}
                    </div>
                    <p className="mt-3 text-[13px] text-mute">
                      {salon.staff.length} {salon.staff.length === 1 ? "barber" : "barbers"} · {salon.services.length}{" "}
                      {salon.services.length === 1 ? "style" : "styles"}
                      {ready ? "" : " · Hidden from Explore"}
                    </p>
                  </Link>
                );
              })
            : null}
        </div>
      </div>
    </main>
  );
}

export function NewSalonScreen() {
  useDocumentTitle("New salon");
  const navigate = useNavigate();
  const addCreatedSalon = useAppStore((state) => state.addCreatedSalon);
  const [form, setForm] = useState<CreateSalonInput>({
    name: "",
    focus: "men",
    areaId: "bandra-west",
    address: "",
    tagline: "",
    about: "",
    open: "10:00",
    close: "21:00",
    closedWeekdays: [],
    amenities: ["Sanitised tools"],
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CreateSalonInput, string>>>({});
  const [busy, setBusy] = useState(false);

  function patch(next: Partial<CreateSalonInput>) {
    setForm((current) => ({ ...current, ...next }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = salonFieldErrors(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setBusy(true);
    try {
      const salon = await api.createSalon(form);
      addCreatedSalon(salon);
      navigate(`/admin/${salon.id}`, { replace: true });
    } catch (reason) {
      setErrors({ name: messageOf(reason) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="pb-12">
      <ScreenHeader title="New salon" fallback="/admin" />
      <form onSubmit={(event) => void submit(event)} className="grid max-w-xl gap-4 px-5 lg:px-10">
        <Field label="Salon name" error={errors.name}>
          <input className={fieldClass} value={form.name} onChange={(event) => patch({ name: event.target.value })} />
        </Field>
        <Field label="Who it is for">
          <div className="flex flex-wrap gap-2">
            {focusOptions.map((item) => (
              <Toggle
                key={item.id}
                pressed={form.focus === item.id}
                onClick={() => patch({ focus: item.id })}
                label={item.label}
              />
            ))}
          </div>
        </Field>
        <Field label="Area" error={errors.areaId}>
          <select className={fieldClass} value={form.areaId} onChange={(event) => patch({ areaId: event.target.value })}>
            {cities.map((city) => (
              <optgroup key={city} label={city}>
                {areas
                  .filter((area) => area.city === city)
                  .map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.label}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field label="Address" error={errors.address}>
          <input
            className={fieldClass}
            placeholder="14th Road"
            value={form.address}
            onChange={(event) => patch({ address: event.target.value })}
          />
        </Field>
        <Field label="Tagline" error={errors.tagline}>
          <input
            className={fieldClass}
            placeholder="Quiet cuts and beard work"
            value={form.tagline}
            onChange={(event) => patch({ tagline: event.target.value })}
          />
        </Field>
        <Field label="About" error={errors.about}>
          <textarea
            className={`${fieldClass} min-h-28 py-3`}
            value={form.about}
            onChange={(event) => patch({ about: event.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Opens" error={errors.open}>
            <input className={fieldClass} type="time" value={form.open} onChange={(event) => patch({ open: event.target.value })} />
          </Field>
          <Field label="Closes">
            <input className={fieldClass} type="time" value={form.close} onChange={(event) => patch({ close: event.target.value })} />
          </Field>
        </div>
        <Field label="Closed days" hint="Leave empty if the salon is open all week.">
          <div className="flex flex-wrap gap-2">
            {weekdays.map((label, day) => {
              const selected = form.closedWeekdays.includes(day);
              return (
                <Toggle
                  key={label}
                  pressed={selected}
                  label={label}
                  onClick={() =>
                    patch({
                      closedWeekdays: selected
                        ? form.closedWeekdays.filter((item) => item !== day)
                        : [...form.closedWeekdays, day],
                    })
                  }
                />
              );
            })}
          </div>
        </Field>
        <Field label="Amenities" error={errors.amenities}>
          <div className="flex flex-wrap gap-2">
            {amenityOptions.map((amenity) => {
              const selected = form.amenities.includes(amenity);
              return (
                <Toggle
                  key={amenity}
                  pressed={selected}
                  label={amenity}
                  onClick={() =>
                    patch({
                      amenities: selected ? form.amenities.filter((item) => item !== amenity) : [...form.amenities, amenity],
                    })
                  }
                />
              );
            })}
          </div>
        </Field>
        <Button type="submit" disabled={busy} className="w-full sm:w-auto">
          {busy ? "Saving…" : "Save salon"}
        </Button>
      </form>
    </main>
  );
}

export function AdminSalonScreen() {
  useDocumentTitle("Salon desk");
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const edits = useAppStore((state) => state.edits);
  const addCatalogService = useAppStore((state) => state.addCatalogService);
  const removeCatalogService = useAppStore((state) => state.removeCatalogService);
  const addCatalogStaff = useAppStore((state) => state.addCatalogStaff);
  const removeCatalogStaff = useAppStore((state) => state.removeCatalogStaff);
  const removeCreatedSalon = useAppStore((state) => state.removeCreatedSalon);
  const [salon, setSalon] = useState<Salon | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    let live = true;
    api
      .getSalon(id)
      .then((row) => {
        if (!live) return;
        setSalon(row);
        setStatus("ready");
      })
      .catch((reason: unknown) => {
        if (!live) return;
        setError(messageOf(reason));
        setStatus("error");
      });
    return () => {
      live = false;
    };
  }, [id]);

  const owned = edits.created.some((item) => item.id === id);
  const addedStyles = new Set(edits.services.filter((item) => item.salonId === id).map((item) => item.service.id));
  const addedStaff = new Set(edits.staff.filter((item) => item.salonId === id).map((item) => item.person.id));

  async function removeSalon() {
    setRemoving(true);
    try {
      await api.deleteSalon(id);
      removeCreatedSalon(id);
      navigate("/admin", { replace: true });
    } catch (reason) {
      setError(messageOf(reason));
      setConfirm(false);
    } finally {
      setRemoving(false);
    }
  }

  if (status === "loading") {
    return (
      <main>
        <ScreenHeader title="Salon" fallback="/admin" />
        <div className="px-5">
          <Skeleton className="h-40" />
        </div>
      </main>
    );
  }

  if (!salon) {
    return (
      <main>
        <ScreenHeader title="Salon" fallback="/admin" />
        <div className="px-5">
          <EmptyState title="This salon is not on the desk" body={error || "It may have been removed."} />
        </div>
      </main>
    );
  }

  const place = placeOf(salon.areaId);
  const listed = salon.services.length > 0 && salon.staff.length > 0;

  return (
    <main className="pb-16">
      <ScreenHeader title={salon.name} fallback="/admin" />
      <div className="px-5 lg:px-10">
        <p className="text-[14px] text-mute">
          {focusLabel(salon.focus)} · {place?.label}, {place?.city}
        </p>
        <p className="mt-2 text-[14px] leading-relaxed text-ink">{salon.tagline}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Link to={`/salon/${salon.id}`} className="text-[13px] font-semibold text-copper-ink">
            View as a guest
          </Link>
          <span className="text-[13px] text-mute">{listed ? "Visible in Explore" : "Hidden until it has a style and a barber"}</span>
        </div>
        {error ? <p className="mt-3 text-[13px] text-copper-ink">{error}</p> : null}

        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <StyleEditor
            salon={salon}
            removable={addedStyles}
            onAdd={(service) => {
              addCatalogService(salon.id, service);
              setSalon({ ...salon, services: [...salon.services, service] });
            }}
            onRemove={async (serviceId) => {
              await api.deleteService(salon.id, serviceId);
              removeCatalogService(salon.id, serviceId);
              setSalon({ ...salon, services: salon.services.filter((item) => item.id !== serviceId) });
            }}
          />
          <StaffEditor
            salon={salon}
            removable={addedStaff}
            onAdd={(person) => {
              addCatalogStaff(salon.id, person);
              setSalon({ ...salon, staff: [...salon.staff, person] });
            }}
            onRemove={async (staffId) => {
              await api.deleteStaff(salon.id, staffId);
              removeCatalogStaff(salon.id, staffId);
              setSalon({ ...salon, staff: salon.staff.filter((item) => item.id !== staffId) });
            }}
          />
        </div>

        {owned ? (
          <button type="button" className="mt-10 text-[14px] font-semibold text-copper-ink" onClick={() => setConfirm(true)}>
            Remove this salon
          </button>
        ) : null}
      </div>
      <Sheet open={confirm} title="Remove this salon?" showDone={false} onClose={() => setConfirm(false)}>
        <p className="text-[14px] leading-relaxed text-mute">
          {salon.name} leaves Explore on this device. Bookings already made stay in the guest list.
        </p>
        <div className="mt-5 grid gap-2">
          <Button tone="secondary" onClick={() => setConfirm(false)}>
            Keep it
          </Button>
          <Button disabled={removing} onClick={() => void removeSalon()}>
            {removing ? "Removing…" : "Remove salon"}
          </Button>
        </div>
      </Sheet>
    </main>
  );
}

function StyleEditor({
  salon,
  removable,
  onAdd,
  onRemove,
}: {
  salon: Salon;
  removable: Set<string>;
  onAdd: (service: Salon["services"][number]) => void;
  onRemove: (serviceId: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ServiceCategory>("cut");
  const [durationMin, setDurationMin] = useState("45");
  const [priceInr, setPriceInr] = useState("799");
  const [detail, setDetail] = useState("");
  const [errors, setErrors] = useState<Partial<Record<"name" | "durationMin" | "priceInr" | "detail", string>>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const input = {
      salonId: salon.id,
      name,
      category,
      durationMin: Number(durationMin),
      priceInr: Number(priceInr),
      detail,
    };
    const nextErrors = serviceFieldErrors(input);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setBusy(true);
    setFormError("");
    try {
      const service = await api.createService(input);
      onAdd(service);
      setName("");
      setDetail("");
    } catch (reason) {
      setFormError(messageOf(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2 className="text-[18px] font-semibold tracking-[-0.02em]">Styles</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-mute">The price and time guests book.</p>
      <ul className="mt-4 grid gap-2">
        {salon.services.map((service) => (
          <li key={service.id} className="flex items-center justify-between gap-3 rounded-[20px] bg-paper px-4 py-3">
            <span>
              <span className="block text-[15px] font-medium">{service.name}</span>
              <span className="text-[13px] text-mute">
                {inr(service.priceInr)} · {service.durationMin} min
              </span>
            </span>
            {removable.has(service.id) ? (
              <button type="button" className="min-h-11 text-[13px] font-semibold text-copper-ink" onClick={() => void onRemove(service.id).catch((reason: unknown) => setFormError(messageOf(reason)))}>
                Remove
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      <form onSubmit={(event) => void submit(event)} className="mt-4 grid gap-3">
        <Field label="Style name" error={errors.name}>
          <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Signature cut" />
        </Field>
        <Field label="Category">
          <select className={fieldClass} value={category} onChange={(event) => setCategory(event.target.value as ServiceCategory)}>
            {styleCategories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Minutes" error={errors.durationMin}>
            <input className={fieldClass} inputMode="numeric" value={durationMin} onChange={(event) => setDurationMin(event.target.value)} />
          </Field>
          <Field label="Price (₹)" error={errors.priceInr}>
            <input className={fieldClass} inputMode="numeric" value={priceInr} onChange={(event) => setPriceInr(event.target.value)} />
          </Field>
        </div>
        <Field label="Description" error={errors.detail}>
          <input className={fieldClass} value={detail} onChange={(event) => setDetail(event.target.value)} placeholder="Scissor cut, neck tidy, and a styled finish." />
        </Field>
        {formError ? <p className="text-[13px] text-copper-ink">{formError}</p> : null}
        <Button type="submit" disabled={busy}>
          {busy ? "Adding…" : "Add style"}
        </Button>
      </form>
    </section>
  );
}

function StaffEditor({
  salon,
  removable,
  onAdd,
  onRemove,
}: {
  salon: Salon;
  removable: Set<string>;
  onAdd: (person: Salon["staff"][number]) => void;
  onRemove: (staffId: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState(staffRoles[0] ?? "Barber");
  const [years, setYears] = useState("5");
  const [specialties, setSpecialties] = useState("");
  const [errors, setErrors] = useState<Partial<Record<"name" | "role" | "years" | "specialties", string>>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const input = { salonId: salon.id, name, role, years: Number(years), specialties };
    const nextErrors = staffFieldErrors(input);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setBusy(true);
    setFormError("");
    try {
      const person = await api.createStaff(input);
      onAdd(person);
      setName("");
      setSpecialties("");
    } catch (reason) {
      setFormError(messageOf(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2 className="text-[18px] font-semibold tracking-[-0.02em]">Barbers</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-mute">Who can take the chair.</p>
      <ul className="mt-4 grid gap-2">
        {salon.staff.map((person) => (
          <li key={person.id} className="flex items-center justify-between gap-3 rounded-[20px] bg-paper px-4 py-3">
            <span className="flex items-center gap-3">
              <img src={person.photo} alt="" className="h-11 w-11 rounded-full object-cover" />
              <span>
                <span className="block text-[15px] font-medium">{person.name}</span>
                <span className="text-[13px] text-mute">
                  {person.role} · {person.years} yrs
                </span>
              </span>
            </span>
            {removable.has(person.id) ? (
              <button type="button" className="min-h-11 text-[13px] font-semibold text-copper-ink" onClick={() => void onRemove(person.id).catch((reason: unknown) => setFormError(messageOf(reason)))}>
                Remove
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      <form onSubmit={(event) => void submit(event)} className="mt-4 grid gap-3">
        <Field label="Name" error={errors.name}>
          <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Kabir Sethi" />
        </Field>
        <Field label="Role" error={errors.role}>
          <select className={fieldClass} value={role} onChange={(event) => setRole(event.target.value)}>
            {staffRoles.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Years" error={errors.years}>
          <input className={fieldClass} inputMode="numeric" value={years} onChange={(event) => setYears(event.target.value)} />
        </Field>
        <Field label="Specialties" hint="Separate with commas." error={errors.specialties}>
          <input className={fieldClass} value={specialties} onChange={(event) => setSpecialties(event.target.value)} placeholder="Skin fades, Scissor cuts" />
        </Field>
        {formError ? <p className="text-[13px] text-copper-ink">{formError}</p> : null}
        <Button type="submit" disabled={busy}>
          {busy ? "Adding…" : "Add barber"}
        </Button>
      </form>
    </section>
  );
}

function Toggle({ pressed, label, onClick }: { pressed: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`inline-flex min-h-10 items-center rounded-full px-4 text-[13px] font-medium ${
        pressed ? "bg-charcoal text-ivory" : "bg-paper text-ink ring-1 ring-line"
      }`}
    >
      {label}
    </button>
  );
}
