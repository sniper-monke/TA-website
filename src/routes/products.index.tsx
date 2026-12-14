import { createFileRoute } from "@tanstack/react-router";
import Products, { type ShopSearch } from "@/reference/pages/Products";
import shopCss from "../shop-all.css?url";

export const Route = createFileRoute("/products/")({
  validateSearch: (raw): ShopSearch => ({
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
  component: ShopOverview,
});

function ShopOverview() {
  return <Products {...Route.useSearch()} />;
}
