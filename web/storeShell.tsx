import { Outlet, useLocation } from "react-router-dom";
import { StoreFooter, StoreHeader } from "./components/StoreChrome";
import { StoreProvider } from "./store/StoreProvider";

export function StoreShell() {
  const location = useLocation();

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