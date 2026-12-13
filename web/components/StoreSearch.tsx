import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { searchCatalog } from "../searchCatalog";
import { formatMoney } from "../store/format";
import { terms } from "../terminology";

const SUGGESTION_LIMIT = 8;

type StoreSearchProps = {
  query: string;
  onQueryChange: (value: string) => void;
};

export function StoreSearch({ query, onQueryChange }: StoreSearchProps) {
  const navigate = useNavigate();
  const searchId = useId();
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const trimmed = query.trim();
  const matches = useMemo(
    () => (trimmed ? searchCatalog(trimmed, SUGGESTION_LIMIT) : []),
    [trimmed],
  );
  const showPanel = open && trimmed.length > 0;

  useEffect(() => {
    if (!trimmed) setActiveIndex(-1);
    else if (activeIndex >= matches.length) setActiveIndex(matches.length - 1);
  }, [trimmed, matches.length, activeIndex]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (wrapRef.current?.contains(event.target as Node)) return;
      setOpen(false);
      setActiveIndex(-1);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  function goToResults(q: string) {
    const next = q.trim();
    setOpen(false);
    setActiveIndex(-1);
    if (next) navigate(`/?q=${encodeURIComponent(next)}`);
    else navigate("/");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    goToResults(query);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
      return;
    }
    if (!showPanel || matches.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % matches.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i <= 0 ? matches.length - 1 : i - 1));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      const pick = matches[activeIndex];
      if (pick) {
        setOpen(false);
        navigate(`/product/${pick.id}`);
      }
    }
  }

  function onPick(id: string) {
    setOpen(false);
    setActiveIndex(-1);
    navigate(`/product/${id}`);
  }

  return (
    <div className="store-search-wrap" ref={wrapRef}>
      <form className="store-search" role="search" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor={searchId}>
          Search products
        </label>
        <input
          ref={inputRef}
          id={searchId}
          type="search"
          name="q"
          role="combobox"
          placeholder={terms.searchPlaceholder}
          value={query}
          onChange={(e) => {
            onQueryChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => trimmed && setOpen(true)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={showPanel}
          aria-controls={showPanel ? listId : undefined}
          aria-activedescendant={
            showPanel && activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined
          }
        />
        <button type="submit" className="store-search-btn" aria-label="Search">
          <SearchIcon />
        </button>
      </form>
      {showPanel ? (
        <div className="store-search-panel" role="presentation">
          <ul id={listId} className="store-search-suggestions" role="listbox" aria-label="Product matches">
            {matches.length === 0 ? (
              <li className="store-search-empty" role="presentation">
                No products match “{trimmed}”
              </li>
            ) : (
              matches.map((product, index) => (
                <li key={product.id} role="option" id={`${listId}-opt-${index}`} aria-selected={activeIndex === index}>
                  <button
                    type="button"
                    className={activeIndex === index ? "is-active" : undefined}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onPick(product.id)}
                  >
                    <span className="store-search-thumb">
                      <img src={product.imageSrc} alt="" loading="lazy" decoding="async" />
                    </span>
                    <span className="store-search-meta">
                      <span className="store-search-title">{product.title}</span>
                      <span className="store-search-sub">
                        {product.category} · {formatMoney(product.priceCents)}
                      </span>
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}