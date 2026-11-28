import { create } from "zustand";
import { persist } from "zustand/middleware";
import { seedBookings, seedFavourites } from "./data/seed";
import type { Booking, CatalogEdits, Draft, Salon, Service, Session, Staff } from "./types";
import { bindBookings } from "./services/bridge";
import { bindCatalog } from "./services/catalogBridge";

type AppState = {
  session: Session | null;
  pendingPhone: string | null;
  locationId: string;
  favourites: string[];
  bookings: Booking[];
  draft: Draft | null;
  upiId: string;
  profileName: string;
  edits: CatalogEdits;
  setPendingPhone: (phone: string | null) => void;
  setSession: (session: Session) => void;
  logout: () => void;
  setName: (name: string) => void;
  setUpi: (upiId: string) => void;
  setLocation: (locationId: string) => void;
  toggleFavourite: (salonId: string) => void;
  setDraft: (draft: Draft | null) => void;
  patchDraft: (patch: Partial<Draft>) => void;
  addBooking: (booking: Booking) => void;
  markCancelled: (id: string) => void;
  addCreatedSalon: (salon: Salon) => void;
  removeCreatedSalon: (id: string) => void;
  addCatalogService: (salonId: string, service: Service) => void;
  removeCatalogService: (salonId: string, serviceId: string) => void;
  addCatalogStaff: (salonId: string, person: Staff) => void;
  removeCatalogStaff: (salonId: string, staffId: string) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      session: null,
      pendingPhone: null,
      locationId: "bandra-west",
      favourites: seedFavourites,
      bookings: seedBookings(),
      draft: null,
      upiId: "arjunmehta@okhdfcbank",
      profileName: "Arjun Mehta",
      edits: { created: [], services: [], staff: [] },
      setPendingPhone: (pendingPhone) => set({ pendingPhone }),
      setSession: (session) => set({ session, pendingPhone: null, profileName: session.name }),
      logout: () => set({ session: null, pendingPhone: null, draft: null }),
      setName: (name) =>
        set((state) => ({
          profileName: name,
          session: state.session ? { ...state.session, name } : state.session,
        })),
      setUpi: (upiId) => set({ upiId }),
      setLocation: (locationId) => set({ locationId }),
      toggleFavourite: (salonId) =>
        set((state) => ({
          favourites: state.favourites.includes(salonId)
            ? state.favourites.filter((id) => id !== salonId)
            : [salonId, ...state.favourites],
        })),
      setDraft: (draft) => set({ draft }),
      patchDraft: (patch) =>
        set((state) => ({
          draft: state.draft ? { ...state.draft, ...patch } : state.draft,
        })),
      addBooking: (booking) => set((state) => ({ bookings: [booking, ...state.bookings] })),
      markCancelled: (id) =>
        set((state) => ({
          bookings: state.bookings.map((booking) =>
            booking.id === id ? { ...booking, status: "cancelled" } : booking,
          ),
        })),
      addCreatedSalon: (salon) =>
        set((state) => ({ edits: { ...state.edits, created: [salon, ...state.edits.created] } })),
      removeCreatedSalon: (id) =>
        set((state) => ({
          edits: {
            created: state.edits.created.filter((salon) => salon.id !== id),
            services: state.edits.services.filter((item) => item.salonId !== id),
            staff: state.edits.staff.filter((item) => item.salonId !== id),
          },
        })),
      addCatalogService: (salonId, service) =>
        set((state) => ({
          edits: { ...state.edits, services: [...state.edits.services, { salonId, service }] },
        })),
      removeCatalogService: (salonId, serviceId) =>
        set((state) => ({
          edits: {
            ...state.edits,
            services: state.edits.services.filter((item) => !(item.salonId === salonId && item.service.id === serviceId)),
          },
        })),
      addCatalogStaff: (salonId, person) =>
        set((state) => ({
          edits: { ...state.edits, staff: [...state.edits.staff, { salonId, person }] },
        })),
      removeCatalogStaff: (salonId, staffId) =>
        set((state) => ({
          edits: {
            ...state.edits,
            staff: state.edits.staff.filter((item) => !(item.salonId === salonId && item.person.id === staffId)),
          },
        })),
    }),
    {
      name: "groomly",
      version: 1,
      partialize: (state) => ({
        session: state.session,
        pendingPhone: state.pendingPhone,
        locationId: state.locationId,
        favourites: state.favourites,
        bookings: state.bookings,
        draft: state.draft,
        upiId: state.upiId,
        profileName: state.profileName,
        edits: state.edits,
      }),
    },
  ),
);

bindBookings(() => useAppStore.getState().bookings);
bindCatalog(() => useAppStore.getState().edits);
