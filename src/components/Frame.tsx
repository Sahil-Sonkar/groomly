import { CalendarBlank, Compass, Heart, House, User } from "@phosphor-icons/react";
import { useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { cx } from "../lib/format";

const items = [
  { to: "/", label: "Home", icon: House, end: true },
  { to: "/explore", label: "Explore", icon: Compass, end: false },
  { to: "/bookings", label: "Bookings", icon: CalendarBlank, end: false },
  { to: "/favourites", label: "Favourites", icon: Heart, end: false },
  { to: "/profile", label: "Profile", icon: User, end: false },
];

function hidesNav(pathname: string) {
  if (pathname === "/splash" || pathname === "/login" || pathname === "/otp" || pathname === "/support") return true;
  if (pathname.startsWith("/admin")) return true;
  if (pathname.startsWith("/salon/")) return true;
  if (pathname.startsWith("/book/")) return true;
  if (pathname.startsWith("/booked")) return true;
  return /^\/bookings\/.+/.test(pathname);
}

export function Frame() {
  const { pathname } = useLocation();
  const hide = hidesNav(pathname);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-[100dvh] bg-ivory lg:bg-desk">
      <div className="relative mx-auto min-h-[100dvh] w-full max-w-[480px] bg-ivory lg:max-w-[1120px]">
        <div className={hide ? "" : "pb-nav"}>
          <Outlet />
        </div>
        {hide ? null : (
          <nav
            aria-label="Primary"
            className="fixed bottom-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-t border-line bg-ivory/95 backdrop-blur-md lg:bottom-5 lg:w-auto lg:rounded-full lg:border lg:px-2 lg:shadow-[0_12px_40px_rgba(36,31,27,0.1)]"
          >
            <div className="flex items-stretch px-1 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] lg:gap-1 lg:pb-1">
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cx(
                      "flex min-h-12 min-w-[64px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 text-[12px] font-medium lg:flex-none lg:px-4",
                      isActive ? "text-copper-ink" : "text-mute",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon size={22} weight={isActive ? "fill" : "regular"} aria-hidden="true" />
                      {item.label}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
