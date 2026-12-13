import { useEffect } from "react";
import { Link } from "react-router-dom";
import { cover } from "../placeholders";
import { livrables } from "../routes";
import { SommaireButton } from "../shell";

export function Home() {
  useEffect(() => {
    document.title = "AMAGOON";
  }, []);

  return (
    <>
      <section className="hero" aria-labelledby="marque">
        <figure className="hero-media">
          <Plate />
          <figcaption className="image-word">Image</figcaption>
        </figure>
        <div className="hero-copy">
          <div className="hero-top">
            <SommaireButton />
          </div>
          <h1 id="marque" className="brand">
            AMAGOON
          </h1>
          <div className="hero-bottom">
            <p className="headline">{cover.headline}</p>
            <p className="sentence">{cover.sentence}</p>
            <div className="cta-row">
              <a className="btn btn-primary" href="#sommaire-page">
                {cover.ctaPrimary}
                <span className="sr-only">, sommaire</span>
              </a>
              <Link className="btn btn-ghost" to="/carte">
                {cover.ctaSecondary}
                <span className="sr-only">, carte</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="index-section" id="sommaire-page" aria-labelledby="sommaire-heading">
        <div className="index-intro">
          <h2 id="sommaire-heading">Sommaire</h2>
        </div>
        <ol className="index-list">
          {livrables.map((item) => (
            <li key={item.href}>
              <Link className="index-row" to={item.href}>
                <span className="index-no">{item.index}</span>
                <span className="index-label">{item.label}</span>
                <span className="index-end">
                  <span className="rule" aria-hidden="true" />
                  <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function Arrow() {
  return (
    <svg className="arrow" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <path d="M4 11h12M12 6l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function Plate() {
  return (
    <svg className="plate" viewBox="0 0 900 1100" fill="none" aria-hidden="true">
      <circle cx="560" cy="430" r="268" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="560" cy="430" r="168" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="560" cy="430" r="5" fill="currentColor" />
      <path d="M560 110V760" stroke="currentColor" strokeWidth="1" />
      <path d="M250 430H860" stroke="currentColor" strokeWidth="1" />
      <path d="M292 168H828" stroke="currentColor" strokeWidth="1" />
      <path d="M292 156v24M828 156v24" stroke="currentColor" strokeWidth="1" />
      <circle cx="292" cy="168" r="3.2" fill="currentColor" />
      <circle cx="828" cy="168" r="3.2" fill="currentColor" />
      <rect x="390" y="620" width="300" height="210" stroke="currentColor" strokeWidth="1.15" />
      <path d="M390 690H690M390 760H690M460 620V830M530 620V830M600 620V830" stroke="currentColor" strokeWidth="0.7" />
      <path d="M160 930H820" stroke="currentColor" strokeWidth="1" />
      <path d="M160 918v24M820 918v24" stroke="currentColor" strokeWidth="1" />
      <path d="M430 980h40M500 968v24" stroke="currentColor" strokeWidth="0.8" />
    </svg>
  );
}