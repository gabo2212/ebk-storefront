import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ledes } from "../placeholders";

export function Missing() {
  useEffect(() => {
    document.title = "Not found — EBKZONE";
  }, []);

  return (
    <div className="store-page store-narrow">
      <h1>Page not found</h1>
      <p className="lede">{ledes.missing}</p>
      <Link className="btn-store-primary" to="/">
        Back to shop
      </Link>
      <p className="store-footer-links" style={{ marginTop: "1.5rem" }}>
        <Link to="/presentation">Architecture deck</Link>
      </p>
    </div>
  );
}