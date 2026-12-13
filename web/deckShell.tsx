import { Outlet } from "react-router-dom";

/** Full-viewport shell for the presentation deck — no shop chrome. */
export function DeckShell() {
  return (
    <>
      <a className="skip" href="#deck-title">
        Skip to slide
      </a>
      <Outlet />
    </>
  );
}