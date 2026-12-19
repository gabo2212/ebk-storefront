import { describe, expect, it } from "vitest";
import { catalog, getProduct, type CatalogProduct } from "../web/catalog";
import { recommendProducts } from "../web/recommendCatalog";

function stubProduct(
  partial: Pick<CatalogProduct, "id" | "title" | "tagline" | "category"> &
    Partial<CatalogProduct>,
): CatalogProduct {
  return {
    description: partial.title,
    priceCents: 100,
    imageHue: 0,
    condition: "New",
    imageSrc: "",
    wChewsRating: 4,
    ...partial,
  };
}

describe("recommendProducts", () => {
  it("excludes the current product", () => {
    const current = getProduct("chester-hot-fries-possessed-edition");
    expect(current).toBeDefined();

    const recs = recommendProducts(current!.id, catalog);
    expect(recs.every((p) => p.id !== current!.id)).toBe(true);
    expect(recs.some((p) => p.id === current!.id)).toBe(false);
  });

  it("prefers same category over cross-category title overlap", () => {
    const viewed = stubProduct({
      id: "viewed-food",
      title: "Alpha Special Plate",
      tagline: "Kitchen-adjacent · sealed for transit",
      category: "Food",
    });
    const sameCategory = stubProduct({
      id: "same-food",
      title: "Zeta Unrelated Bowl",
      tagline: "Kitchen-adjacent · sealed for transit",
      category: "Food",
    });
    const overlapOther = stubProduct({
      id: "overlap-drink",
      title: "Alpha Special Plate Drink",
      tagline: "Single-serve · chill chain noted",
      category: "Drinks",
    });
    const fixture = [viewed, overlapOther, sameCategory];

    const recs = recommendProducts(viewed.id, fixture, 2);
    expect(recs.map((p) => p.id)).toEqual(["same-food", "overlap-drink"]);
  });

  it("ranks title or tagline word overlap above unrelated products", () => {
    const viewed = stubProduct({
      id: "viewed-wings",
      title: "Carti Red Cup Wings",
      tagline: "Kitchen-adjacent · sealed for transit",
      category: "Food",
    });
    const titleOverlap = stubProduct({
      id: "title-overlap",
      title: "Carti Extra Wings",
      tagline: "Kitchen-adjacent · sealed for transit",
      category: "Food",
    });
    const unrelated = stubProduct({
      id: "unrelated-food",
      title: "Plain Potato Plate",
      tagline: "Kitchen-adjacent · sealed for transit",
      category: "Food",
    });
    const taglineViewed = stubProduct({
      id: "viewed-tagline",
      title: "Quiet Mystery Tin",
      tagline: "Night-market glow wrap",
      category: "Mystery Boxes",
    });
    const taglineOverlap = stubProduct({
      id: "tagline-overlap",
      title: "Other Sealed Crate",
      tagline: "Night-market glow wrap",
      category: "Mystery Boxes",
    });
    const taglineMiss = stubProduct({
      id: "tagline-miss",
      title: "Blank Cardboard Cube",
      tagline: "Contents undisclosed · weight listed",
      category: "Mystery Boxes",
    });

    const substringTrap = stubProduct({
      id: "substring-trap",
      title: "Polar Bear Expired Potato Chips",
      tagline: "Kitchen-adjacent · sealed for transit",
      category: "Food",
    });

    const titleRecs = recommendProducts(
      viewed.id,
      [viewed, unrelated, substringTrap, titleOverlap],
      3,
    );
    expect(titleRecs[0]?.id).toBe("title-overlap");
    expect(titleRecs.map((p) => p.id)).toContain("unrelated-food");
    expect(titleRecs[0]?.id).not.toBe("substring-trap");

    const taglineRecs = recommendProducts(
      taglineViewed.id,
      [taglineViewed, taglineMiss, taglineOverlap],
      2,
    );
    expect(taglineRecs[0]?.id).toBe("tagline-overlap");
  });

  it("returns at most the requested limit and defaults to 6", () => {
    const current = getProduct("carti-red-cup");
    expect(current).toBeDefined();

    expect(recommendProducts(current!.id, catalog, 4)).toHaveLength(4);
    expect(recommendProducts(current!.id, catalog, 6)).toHaveLength(6);
    expect(recommendProducts(current!.id, catalog)).toHaveLength(6);
  });

  it("returns an empty list when the product id is unknown", () => {
    expect(recommendProducts("missing-sku", catalog)).toEqual([]);
  });
});
