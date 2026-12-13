import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { livrables } from "./routes";
import { ledes } from "./placeholders";
import { Slot } from "./slot";

type MenuApi = {
  open: boolean;
  toggle: () => void;
  close: (restoreFocus?: boolean) => void;
  setTrigger: (node: HTMLButtonElement | null) => void;
};

const MenuContext = createContext<MenuApi | null>(null);

export function Shell() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const location = useLocation();
  const first = useRef(true);

  useEffect(() => {
    setOpen(false);
    if (first.current) {
      first.current = false;
      return;
    }
    document.getElementById("contenu")?.focus();
  }, [location.pathname]);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) trigger.current?.focus();
  }, []);

  const api = useMemo<MenuApi>(
    () => ({
      open,
      toggle: () => setOpen((value) => !value),
      close,
      setTrigger: (node) => {
        trigger.current = node;
      },
    }),
    [open, close],
  );

  return (
    <MenuContext.Provider value={api}>
      <a className="skip" href="#contenu">
        Aller au contenu
      </a>
      <div className="crop" aria-hidden="true">
        <span className="tl" />
        <span className="tr" />
        <span className="bl" />
        <span className="br" />
      </div>
      {open ? <SommairePanel /> : null}
      <main id="contenu" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="footer">
        <p>TP — Architecture applicative d'une boutique en ligne</p>
        <p>
          <Slot>{ledes.footer}</Slot>
        </p>
      </footer>
    </MenuContext.Provider>
  );
}

export function SommaireButton() {
  const menu = useContext(MenuContext);
  if (!menu) return null;
  return (
    <button
      type="button"
      className="sommaire"
      aria-expanded={menu.open}
      aria-controls="sommaire"
      onClick={menu.toggle}
      ref={menu.setTrigger}
    >
      Sommaire
    </button>
  );
}

function SommairePanel() {
  const menu = useContext(MenuContext);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const location = useLocation();

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !menu) return;
    const focusable = [...panel.querySelectorAll<HTMLElement>("a, button")];
    focusable[0]?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        menu?.close(true);
        return;
      }
      if (event.key !== "Tab" || focusable.length === 0) return;
      const firstItem = focusable[0];
      const lastItem = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);

  if (!menu) return null;

  return (
    <div
      className="sommaire-panel"
      id="sommaire"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      ref={panelRef}
    >
      <div className="sommaire-bar">
        <p id={titleId} className="sommaire-title">
          Sommaire
        </p>
        <button type="button" className="sommaire" onClick={() => menu.close(true)}>
          Fermer
        </button>
      </div>
      <nav className="sommaire-nav" aria-label="Livrables">
        <Link to="/" aria-current={location.pathname === "/" ? "page" : undefined}>
          <span>00</span>
          <span>Couverture</span>
        </Link>
        {livrables.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            aria-current={location.pathname === item.href ? "page" : undefined}
          >
            <span>{item.index}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

