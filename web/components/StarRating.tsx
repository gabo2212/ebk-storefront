import { starFillAt } from "../ratings";

export function StarRating({
  rating,
  className = "product-stars",
}: {
  rating: number;
  className?: string;
}) {
  return (
    <span className={className} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = starFillAt(rating, i);
        const pct = `${Math.round(fill * 100)}%`;
        return (
          <span key={i} className="product-star" title={`${rating} of 5`}>
            <span className="product-star-base">★</span>
            <span className="product-star-fill" style={{ width: pct }}>
              ★
            </span>
          </span>
        );
      })}
    </span>
  );
}