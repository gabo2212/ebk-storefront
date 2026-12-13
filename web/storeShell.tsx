import { useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { StoreFooter, StoreHeader } from "./components/StoreChrome";
import { StoreProvider } from "./store/StoreProvider";

export function StoreShell() {
  const location = useLocation();

  useLayoutEffect(() => {
    const root = document.documentElement;
    const prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prevBehavior;
  }, [location.pathname]);

  return (
    <StoreProvider>
      <a className="skip" href="#contenu">
        Skip to shop content
      </a>
      <StoreHeader />
      <main id="contenu" className="store-main" tabIndex={-1}>
        <Outlet key={location.pathname} />
      </main>
      <StoreFooter />
    </StoreProvider>
  );
}