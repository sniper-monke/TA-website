import { createFileRoute } from "@tanstack/react-router";
import Products from "@/reference/pages/Products";
import shopCss from "../shop-all.css?url";

export const Route = createFileRoute("/products/")({
  validateSearch: (
    raw,
  ): { family?: string; view?: "all"; range?: "acoustic-art" | "studio-accessories" } => ({
    ...(typeof raw["family"] === "string" && { family: raw["family"] }),
    ...(raw["view"] === "all" && { view: raw["view"] }),
    ...((raw["range"] === "acoustic-art" || raw["range"] === "studio-accessories") && {
      range: raw["range"],
    }),
  }),
  head: () => ({
    meta: [{ title: "Shop All Acoustic Products | Timber Acoustics" }],
    links: [{ rel: "stylesheet", href: shopCss }],
  }),
  component: Products,
});
