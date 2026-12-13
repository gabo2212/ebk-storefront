import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { SommaireButton } from "./shell";
import { Slot } from "./slot";

export { Slot };

export function Page({
  folio,
  kicker,
  title,
  lede,
  children,
}: {
  folio: string;
  kicker: string;
  title: string;
  lede?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    document.title = `${title} — AMAGOON`;
  }, [title]);

  return (
    <article className="page">
      <div className="page-tools">
        <SommaireButton />
      </div>
      <p className="brand-lockup">
        <Link to="/">AMAGOON</Link>
      </p>
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      <p className="lede">{lede ?? <Slot />}</p>
      <div className="page-body">{children}</div>
      <p className="folio" aria-hidden="true">
        {folio}
      </p>
    </article>
  );
}
