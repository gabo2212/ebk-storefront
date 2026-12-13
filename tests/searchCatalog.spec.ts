import { describe, expect, it } from "vitest";
import { getProduct, catalog } from "../web/catalog";
import { productMatchesQuery, scoreProduct, searchCatalog } from "../web/searchCatalog";

describe("searchCatalog", () => {
  it("returns empty for blank query", () => {
    expect(searchCatalog("")).toEqual([]);
    expect(searchCatalog("   ")).toEqual([]);
  });

  it("ranks title prefix above includes in description", () => {
    const chester = getProduct("chester-hot-fries-possessed-edition");
    expect(chester).toBeDefined();
    const hits = searchCatalog("chester", 20);
    expect(hits[0]?.id).toBe("chester-hot-fries-possessed-edition");
    const other = catalog.find((p) => p.id !== chester!.id && productMatchesQuery(p, "chester"));
    expect(other).toBeDefined();
    expect(scoreProduct(chester!, "chester")).toBeGreaterThan(scoreProduct(other!, "chester"));
  });

  it("prefers word-start in title over substring in description only", () => {
    const cup = getProduct("carti-red-cup");
    expect(cup).toBeDefined();
    const hits = searchCatalog("carti", 5);
    expect(hits.some((p) => p.id === "carti-red-cup")).toBe(true);
    expect(scoreProduct(cup!, "carti")).toBeGreaterThan(200);
  });

  it("limits suggestion count", () => {
    expect(searchCatalog("a", 3)).toHaveLength(3);
  });
});