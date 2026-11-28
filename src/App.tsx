import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { Frame } from "./components/Frame";
import { Login, Otp, Splash } from "./screens/Auth";
import { BookedScreen } from "./screens/Booked";
import { BookingDetail, BookingsScreen } from "./screens/Bookings";
import { Explore } from "./screens/Explore";
import { FavouritesScreen } from "./screens/Favourites";
import { Home } from "./screens/Home";
import { PayScreen } from "./screens/Pay";
import { ProfileScreen, SupportScreen } from "./screens/Account";
import { AdminSalonScreen, AdminScreen, NewSalonScreen } from "./screens/Admin";
import { isStudioPhone } from "./lib/studio";
import { SalonScreen } from "./screens/Salon";
import { StaffScreen } from "./screens/Staff";
import { TimeScreen } from "./screens/Time";
import { useAppStore } from "./store";

const SPLASH = "groomly-splash";
const NEXT = "groomly-next";

function useHydrated() {
  const [ready, setReady] = useState(() => useAppStore.persist.hasHydrated());
  useEffect(() => {
    if (useAppStore.persist.hasHydrated()) {
      setReady(true);
      return;
    }
    return useAppStore.persist.onFinishHydration(() => setReady(true));
  }, []);
  return ready;
}

function SplashGate() {
  const location = useLocation();
  const seen = sessionStorage.getItem(SPLASH) === "1";
  if (!seen && location.pathname !== "/splash") {
    if (location.pathname !== "/") {
      sessionStorage.setItem(NEXT, `${location.pathname}${location.search}`);
    }
    return <Navigate to="/splash" replace />;
  }
  return <Outlet />;
}

function RequireAuth() {
  const session = useAppStore((state) => state.session);
  const location = useLocation();
  if (!session) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return <Outlet />;
}

function RequireStudio() {
  const phone = useAppStore((state) => state.session?.phone);
  if (!isStudioPhone(phone)) return <Navigate to="/profile" replace />;
  return <Outlet />;
}

export default function App() {
  const ready = useHydrated();
  if (!ready) return <div className="min-h-[100dvh] bg-ivory" />;

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Routes>
        <Route element={<Frame />}>
          <Route element={<SplashGate />}>
            <Route path="/splash" element={<Splash />} />
            <Route path="/login" element={<Login />} />
            <Route path="/otp" element={<Otp />} />
            <Route element={<RequireAuth />}>
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/salon/:id" element={<SalonScreen />} />
              <Route path="/book/:salonId/staff" element={<StaffScreen />} />
              <Route path="/book/:salonId/time" element={<TimeScreen />} />
              <Route path="/book/pay" element={<PayScreen />} />
              <Route path="/booked/:id" element={<BookedScreen />} />
              <Route path="/bookings" element={<BookingsScreen />} />
              <Route path="/bookings/:id" element={<BookingDetail />} />
              <Route path="/favourites" element={<FavouritesScreen />} />
              <Route path="/profile" element={<ProfileScreen />} />
              <Route path="/support" element={<SupportScreen />} />
              <Route element={<RequireStudio />}>
                <Route path="/admin" element={<AdminScreen />} />
                <Route path="/admin/new" element={<NewSalonScreen />} />
                <Route path="/admin/:id" element={<AdminSalonScreen />} />
              </Route>
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
