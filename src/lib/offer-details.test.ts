import { describe, expect, it } from "vitest";
import imported from "@/data/shopify-products.json";
import { absorberOffers } from "@/data/absorber-offers";
import { offerDetails } from "./offer-details";
import type { StoreProduct } from "./storefront";

const products = imported.products as StoreProduct[];

describe("Selected offer details", () => {
  it("preserves the separate 3-inch and 5-inch packs from the export", () => {
    for (const [thickness, count] of [
      [3, 3],
      [5, 2],
    ] as const) {
      const product = products.find(({ slug }) => slug === absorberOffers[thickness])!;
      expect(offerDetails(product, product.variants[0]!)).toEqual({
        size: "2 × 4 ft",
        packSize: count,
        coverage: 8 * count,
      });
    }
  });

  it("derives pack count and coverage from the selection, independently of price", () => {
    const product = products.find(({ slug }) => slug === "timberslat-panels")!;
    const first = product.variants[0]!;
    const fourth = { ...product.variants[2]!, price: first.price };
    expect(offerDetails(product, first)).toMatchObject({ packSize: 2, coverage: 8 });
    expect(offerDetails(product, fourth)).toMatchObject({ packSize: 4, coverage: 16 });
  });

  it("does not calculate coverage for an art pack without structured face dimensions", () => {
    const product = products.find(({ slug }) => slug === "printed-acoustic-wall-panels-set-of-3")!;
    expect(offerDetails(product, product.variants[0]!)).toMatchObject({
      packSize: 3,
      coverage: undefined,
    });
  });

  it("reads the shared unit in the imported Mute Board dimensions", () => {
    const product = products.find(({ name }) => name.startsWith("Mute Board Acoustic"))!;
    expect(offerDetails(product, product.variants[0]!)).toEqual({
      size: "1 × 3 ft",
      packSize: 4,
      coverage: 12,
    });
  });
});
