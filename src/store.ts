import { create } from "zustand";
import { persist } from "zustand/middleware";
import { seedBookings, seedFavourites } from "./data/seed";
import type { Booking, Draft, Session } from "./types";
import { bindBookings } from "./services/bridge";

type AppState = {
  session: Session | null;
  pendingPhone: string | null;
  locationId: string;
  favourites: string[];
  bookings: Booking[];
  draft: Draft | null;
  upiId: string;
  profileName: string;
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
      }),
    },
  ),
);

bindBookings(() => useAppStore.getState().bookings);
