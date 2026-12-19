import { useCallback, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { slideCount } from "./slideMeta";
import { slides } from "./slides";

export function PresentationDeck() {
  const [params, setParams] = useSearchParams();
  const slideParam = params.get("slide");
  const index = clampIndex(slideParam ? Number.parseInt(slideParam, 10) : 0);
  const slide = slides[index];
  const regionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title =
      slide.title === "AMAGOON" ? "AMAGOON — boutique" : `${slide.title} — AMAGOON`;
    document.body.classList.add("deck-mode");
    return () => document.body.classList.remove("deck-mode");
  }, [slide.title]);

  useEffect(() => {
    if (slideParam !== String(index)) {
      setParams({ slide: String(index) }, { replace: true });
    }
  }, [index, slideParam, setParams]);

  const go = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(slideCount - 1, next));
      setParams({ slide: String(clamped) });
    },
    [setParams],
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select")) return;
      if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
        event.preventDefault();
        go(index + 1);
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        go(index - 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        go(0);
      } else if (event.key === "End") {
        event.preventDefault();
        go(slideCount - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index]);

  const progress = ((index + 1) / slideCount) * 100;

  return (
    <div className="deck" ref={regionRef}>
      <header className="deck-top">
        <Link to="/" className="deck-exit">
          ← Boutique
        </Link>
        <p className="deck-counter" aria-live="polite">
          {String(index + 1).padStart(2, "0")} / {String(slideCount).padStart(2, "0")}
        </p>
      </header>
      <article
        className={slide.variant === "cover" ? "deck-slide deck-slide-cover" : "deck-slide"}
        aria-labelledby="deck-title"
        aria-describedby={slide.lede ? "deck-lede" : undefined}
      >
        {slide.kicker ? <p className="deck-kicker">{slide.kicker}</p> : null}
        <h1 id="deck-title" className="deck-title">
          {slide.title}
        </h1>
        {slide.lede ? (
          <p id="deck-lede" className="deck-lede">
            {slide.lede}
          </p>
        ) : null}
        {slide.body ? <div className="deck-body">{slide.body}</div> : null}
      </article>
      <footer className="deck-footer">
        <div
          className="deck-progress"
          role="progressbar"
          aria-valuenow={index + 1}
          aria-valuemin={1}
          aria-valuemax={slideCount}
          aria-label="Progression de la présentation"
        >
          <span className="deck-progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <nav className="deck-nav" aria-label="Navigation des diapositives">
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0}>
            Précédent
          </button>
          <span className="deck-hint">← → ou Espace</span>
          <button type="button" onClick={() => go(index + 1)} disabled={index >= slideCount - 1}>
            Suivant
          </button>
        </nav>
      </footer>
      <button
        type="button"
        className="deck-hit deck-hit-prev"
        aria-label="Previous slide"
        onClick={() => go(index - 1)}
        disabled={index === 0}
      />
      <button
        type="button"
        className="deck-hit deck-hit-next"
        aria-label="Next slide"
        onClick={() => go(index + 1)}
        disabled={index >= slideCount - 1}
      />
    </div>
  );
}

function clampIndex(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(slideCount - 1, raw));
}